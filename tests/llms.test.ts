import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { loadBlogPosts, loadProjects } from "../lib/content";
import { SITE_URL } from "../lib/site-config";

describe("public llms.txt discovery map", () => {
  it("follows llmstxt.org structure and links only to proven canonical public URLs", async () => {
    const raw = await readFile(resolve(import.meta.dirname, "..", "public", "llms.txt"), "utf8");
    const lines = raw.trim().split("\n");

    expect(lines[0]).toBe("# Ghandy");
    expect(raw).toMatch(/^>\s+.+/m);
    expect(raw).not.toMatch(/odd\/tasks|Martin Prieto|Martín Prieto|getting-started-with-vinext/i);

    const posts = new Set(loadBlogPosts().map((post) => `/blog/${post.slug}`));
    const projects = new Set(loadProjects().map((project) => `/projects/${project.slug}`));
    const allowedStatic = new Set([
      "/",
      "/about",
      "/blog",
      "/projects",
    ]);

    const markdownLinks = [...raw.matchAll(/\[[^\]]+\]\((https:\/\/[^)\s]+)\)/g)].map(
      (match) => match[1]!
    );
    expect(markdownLinks.length).toBeGreaterThanOrEqual(6);

    const canonicalLinks = markdownLinks;
    expect(new Set(canonicalLinks).size).toBe(canonicalLinks.length);
    expect(canonicalLinks.every((href) => new URL(href).origin === SITE_URL)).toBe(true);
    expect(canonicalLinks).toContain(`${SITE_URL}/about`);
    expect(canonicalLinks).toContain(`${SITE_URL}/projects/webvinext-site`);
    expect(canonicalLinks).toContain(`${SITE_URL}/blog/lessons-from-astro-cloudflare-portfolio`);

    for (const href of canonicalLinks) {
      const { pathname, search, hash } = new URL(href);
      expect(search + hash).toBe("");
      const isValid =
        allowedStatic.has(pathname) || posts.has(pathname) || projects.has(pathname);
      expect(isValid, `Unpublished canonical URL in public/llms.txt: ${href}`).toBe(true);
    }
  });
});
