// After a local production build: node scripts/check-home-preview-escape.mjs
// Requires the project's installed Wrangler and Brave (BRAVE_BIN may override brave-browser).
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { access, mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const config = fileURLToPath(new URL("../dist/server/wrangler.json", import.meta.url));
await access(config).catch(() => { throw new Error("Build the production Worker before running this check."); });
const wrangler = createRequire(import.meta.url).resolve("wrangler/bin/wrangler.js");
const scratch = await mkdtemp(join(tmpdir(), "home-preview-escape-"));
const children = [];

function launch(command, args, { stdio, env }) {
  // Stop the whole process group in teardown (both tools spawn child processes).
  const child = spawn(command, args, { cwd: scratch, env, stdio, detached: true });
  const process = { child, log: "", failure: null };
  for (const stream of [child.stdout, child.stderr]) {
    stream?.setEncoding("utf8").on("data", chunk => {
      process.log = (process.log + chunk).slice(-8_000);
    });
  }
  child.on("error", error => { process.failure = error; });
  child.on("exit", (code, signal) => {
    process.failure = new Error(`${command} exited (${code ?? signal})`);
  });
  children.push(process);
  return process;
}

async function waitFor(label, sample, predicate = Boolean, timeout = 12_000) {
  const deadline = Date.now() + timeout;
  let observed;
  do {
    observed = await sample();
    if (predicate(observed)) return observed;
    await delay(100);
  } while (Date.now() < deadline);
  throw new Error(`Timed out waiting for ${label}; last observed: ${JSON.stringify(observed)}`);
}

// Chromium DevTools WebSocket protocol over loopback ephemeral port.
async function connect(brave) {
  const wsUrl = await waitFor("Brave DevTools endpoint", () => {
    if (brave.failure) throw brave.failure;
    return brave.log.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/\S+)/)?.[1] ?? false;
  }, Boolean, 20_000);

  const socket = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  const fail = error => {
    brave.failure ??= error;
    for (const finish of pending.values()) finish(error);
  };
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", () => reject(new Error("Brave DevTools WebSocket connection failed")), { once: true });
  });
  brave.child.on("error", fail);
  brave.child.on("exit", () => fail(brave.failure ?? new Error("Brave exited")));
  socket.addEventListener("error", () => fail(new Error("Brave DevTools WebSocket error")));
  socket.addEventListener("close", () => fail(new Error("Brave closed its DevTools WebSocket")));
  socket.addEventListener("message", event => {
    const message = JSON.parse(String(event.data));
    pending.get(message.id)?.(message.error && new Error(message.error.message), message.result);
  });
  return {
    send: (method, params = {}, sessionId) => new Promise((resolve, reject) => {
      if (brave.failure) return reject(brave.failure);
      const current = ++id;
      const timer = setTimeout(() => {
        pending.get(current)?.(new Error(`Brave DevTools timeout: ${method}`));
      }, method === "Browser.getVersion" ? 20_000 : 8_000);
      pending.set(current, (error, result) => {
        clearTimeout(timer);
        pending.delete(current);
        if (error) reject(error);
        else resolve(result);
      });
      socket.send(JSON.stringify({ id: current, method, params, sessionId }));
    }),
    close: () => {
      try { socket.close(); } catch {}
    },
  };
}

async function check() {
  // Keep credentials, cache, and persisted local Worker state out of the checkout.
  const proxy = "http://127.0.0.1:1";
  const env = {
    PATH: process.env.PATH,
    HOME: scratch,
    XDG_CACHE_HOME: scratch,
    XDG_CONFIG_HOME: scratch,
    XDG_DATA_HOME: scratch,
    TMPDIR: scratch,
    CI: "1",
    HTTP_PROXY: proxy,
    HTTPS_PROXY: proxy,
    NO_PROXY: "127.0.0.1,localhost",
    WRANGLER_SEND_METRICS: "false",
    WRANGLER_CACHE_DIR: join(scratch, "wrangler-cache"),
    WRANGLER_LOG_PATH: join(scratch, "wrangler.log"),
    CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: "false",
  };
  const worker = launch(process.execPath, [
    wrangler, "dev", "--config", config, "--env-file", "/dev/null", "--local", "--ip", "127.0.0.1",
    "--port", "0", "--inspector-port", "0", "--persist-to", join(scratch, "worker-state"),
  ], { stdio: ["ignore", "pipe", "pipe"], env });
  const origin = await waitFor("local Worker readiness", async () => {
    if (worker.failure) throw worker.failure;
    const url = worker.log.match(/Ready on (http:\/\/127\.0\.0\.1:\d+)/)?.[1];
    if (!url) return false;
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(2_000), redirect: "error" });
      await response.body?.cancel();
      return response.ok && url;
    } catch {
      return false;
    }
  }, Boolean, 60_000);

  const browserEnv = {
    ...process.env,
    TMPDIR: scratch,
    HTTP_PROXY: proxy,
    HTTPS_PROXY: proxy,
    NO_PROXY: "127.0.0.1,localhost",
  };
  const brave = launch(process.env.BRAVE_BIN || "brave-browser", [
    "--headless=new", "--disable-gpu", "--disable-background-networking", "--disable-component-update",
    "--no-first-run", "--no-default-browser-check", "--remote-debugging-port=0",
    `--user-data-dir=${join(scratch, "browser-profile")}`, `--proxy-server=${proxy}`, "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"], env: browserEnv });
  const { send, close } = await connect(brave);
  try {
  await send("Browser.getVersion");
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const page = (method, params) => send(method, params, sessionId);
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await page("Runtime.evaluate", { expression, returnByValue: true });
    if (exceptionDetails) throw new Error(result.description ?? exceptionDetails.text);
    return result.value;
  };

  await page("Page.bringToFront");
  const navigation = await page("Page.navigate", { url: `${origin}/` });
  assert.equal(navigation.errorText, undefined, "Home navigation must succeed");
  await waitFor("Home document", () => evaluate(`location.origin === ${JSON.stringify(origin)} && document.readyState === 'complete'`));

  // Query the same public controls a visitor sees. Resolve the panel via aria-controls.
  const withPreview = body => evaluate(`(() => {
    const trigger = document.querySelector('button[aria-label="Open People visual preview"]');
    const panel = document.getElementById(trigger.getAttribute('aria-controls'));
    const close = panel.querySelector('button[aria-label="Close People visual preview"]');
    const outside = document.querySelector('header a[href="/projects"]');
    ${body}
  })()`);
  const state = () => withPreview(`
    const image = panel.querySelector('img');
    const active = document.activeElement;
    return {
      expanded: trigger.getAttribute('aria-expanded'),
      hidden: panel.hidden,
      visible: panel.getClientRects().length > 0 && getComputedStyle(panel).visibility === 'visible',
      imageLoaded: image.complete && image.naturalWidth > 0,
      focus: active === close ? 'close' : active === trigger ? 'trigger' : active === outside ? 'outside' : active?.tagName,
    };
  `);
  const isOpen = s => s.expanded === "true" && !s.hidden && s.visible && s.imageLoaded;
  const isClosed = s => s.expanded === "false" && s.hidden && !s.visible;
  const pressEscape = async () => {
    const key = { key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 };
    await page("Input.dispatchKeyEvent", { type: "keyDown", ...key });
    await page("Input.dispatchKeyEvent", { type: "keyUp", ...key });
  };

  assert.ok(isClosed(await state()), "The preview starts closed");
  await withPreview("trigger.focus();");
  await waitFor("People preview to open on trigger focus", state, isOpen);
  await withPreview("close.focus();");
  const inside = await state();
  assert.equal(inside.focus, "close", "Escape must start on the preview's Close button, not on its trigger");
  assert.ok(isOpen(inside), "The preview must still be open before Escape");
  await pressEscape();
  const closedInside = await waitFor("Escape to close the preview from inside", state, isClosed);
  assert.equal(closedInside.focus, "trigger", "Escape from inside must restore trigger focus");
  console.log("PASS: Escape from the preview's Close button hides the preview and restores trigger focus");

  const point = await withPreview(`
    outside.focus();
    trigger.scrollIntoView({ block: 'center', behavior: 'instant' });
    const { left, top, width, height } = trigger.getBoundingClientRect();
    return { x: left + width / 2, y: top + height / 2 };
  `);
  await page("Input.dispatchMouseEvent", { type: "mouseMoved", ...point });
  const hovered = await waitFor("People preview to open on hover", state, isOpen);
  assert.equal(hovered.focus, "outside", "The Projects link must hold focus while the preview is open");
  await pressEscape();
  const closedOutside = await waitFor("Escape to close the hovered preview", state, isClosed);
  assert.equal(closedOutside.focus, "outside", "Escape must not steal focus from the Projects link");
  console.log("PASS: Escape from the Projects link hides the hovered preview and leaves focus on the link");
  } finally {
    close();
  }
}

try {
  await check();
} catch (error) {
  console.error(error);
  for (const { child, log } of children) {
    if (log) console.error(`${child.spawnfile} output:\n${log}`);
  }
  process.exitCode = 1;
} finally {
  for (const { child } of children.reverse()) {
    if (!child.pid) continue;
    const closed = once(child, "close");
    const signal = name => {
      try { process.kill(-child.pid, name); }
      catch (error) { if (error.code !== "ESRCH") throw error; }
    };
    signal("SIGTERM");
    await Promise.race([closed, delay(700)]);
    signal("SIGKILL");
    await Promise.race([closed, delay(1_000)]);
  }
  await rm(scratch, { recursive: true, force: true });
}
