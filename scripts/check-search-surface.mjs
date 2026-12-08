import assert from 'node:assert/strict';

const PUBLIC = 'https://ghandy.dev';
const SELECTED = ['/', '/about', '/projects/webvinext-site', '/blog/lessons-from-astro-cloudflare-portfolio'];
const MISSING = '/blog/getting-started-with-vinext'; // MDX filename, not its published slug.
const MAX_URLS = 250;
const MAX_BYTES = 4 * 1024 * 1024;
const TIMEOUT_MS = 5_000;
const USAGE = `Usage: node scripts/check-search-surface.mjs <origin> [--require-llms]
       node scripts/check-search-surface.mjs --help

Check the public search surface on an HTTP(S) origin (e.g. http://127.0.0.1:4173).
Expect production canonicals even on local previews; never follow redirects.
--require-llms  Also require /llms.txt and verify its links against the sitemap.`;

async function get(origin, path, status, types) {
  const url = new URL(origin);
  url.pathname = path;
  assert.equal(url.pathname, path, `non-normalized request path: ${path}`);
  let response;
  try {
    response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
    assert.equal(response.status, status, `expected HTTP ${status}, got ${response.status}`);
    if (types.length === 0) return { headers: response.headers };
    const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
    assert(types.includes(type), `expected ${types.join(' or ')}, got ${type ?? 'no Content-Type'}`);
    const decoder = new TextDecoder('utf-8', { fatal: true });
    const reader = response.body.getReader();
    let text = '', bytes = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        assert(bytes <= MAX_BYTES, `body exceeds ${MAX_BYTES} bytes`);
        text += decoder.decode(value, { stream: true });
      }
      return { headers: response.headers, text: text + decoder.decode() };
    } finally {
      reader.releaseLock();
    }
  } catch (error) {
    throw new Error(`${path}: ${error.message}${error.cause?.code ? ` (${error.cause.code})` : ''}`);
  } finally {
    await response?.body?.cancel().catch(() => {});
  }
}

function sitemapUrls(xml) {
  // The Worker emits a flat sitemap with one literal loc per url, not a sitemap index.
  const root = xml.trim().match(/^(?:<\?xml\s+[^?]*\?>\s*)?<urlset\s+xmlns=["']http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9["'][^>]*>([\s\S]*)<\/urlset>$/);
  assert(root, '/sitemap.xml: expected a sitemap urlset');
  const entries = /<url>\s*<loc>([^<]+)<\/loc>\s*(?:<lastmod>[^<]+<\/lastmod>\s*)?<\/url>/g;
  const urls = [...root[1].matchAll(entries)].map((match) => match[1].trim());
  assert(!root[1].replace(entries, '').trim(), '/sitemap.xml: unexpected markup in urlset');
  assert(urls.length > 0 && urls.length <= MAX_URLS, `/sitemap.xml: expected 1–${MAX_URLS} URLs, got ${urls.length}`);
  assert.equal(new Set(urls).size, urls.length, '/sitemap.xml: duplicate URL');
  for (const loc of urls) {
    const url = new URL(loc);
    assert(url.origin === PUBLIC && loc === PUBLIC + url.pathname && !url.pathname.includes('//') &&
      (url.pathname === '/' || !url.pathname.endsWith('/')), `/sitemap.xml: non-canonical URL ${loc}`);
  }
  return new Set(urls);
}

function attrs(tag) {
  return new Map([...tag.replace(/^<[^\s/>]+/, '').matchAll(/([^\s=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)]
    .map(([, name, double, single, bare]) => [name.toLowerCase(), double ?? single ?? bare ?? '']));
}

const noindex = /(?:^|[\s,:])(?:noindex|none)(?=$|[\s,])/i;
const readable = (html) => /[\p{L}\p{N}]/u.test(html.replace(/<[^>]*>|&(?:#\w+|\w+);/g, ''));

function checkPage(path, canonical, { headers, text }) {
  // Ignore comments and markup that needs scripting or is not rendered as page content.
  const html = text.replace(/<!--[\s\S]*?-->|<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const tags = [...html.matchAll(/<[a-z][\w:-]*(?:"[^"]*"|'[^']*'|[^'"<>])*>/gi)].map(([tag]) => tag);
  const links = tags.filter((tag) => /^<link[\s/>]/i.test(tag)).map(attrs);
  const canonicals = links.filter((link) => /(?:^|\s)canonical(?:\s|$)/i.test(link.get('rel') ?? ''));
  // Vinext 1.4.6+ / Next.js omits the root trailing slash when trailingSlash is false.
  const canonicalMatches = (href) => href === canonical || (path === '/' && href === PUBLIC);
  assert(canonicals.length === 1 && canonicalMatches(canonicals[0].get('href')),
    `${path}: expected one canonical ${canonical}, got ${JSON.stringify(canonicals.map((link) => link.get('href')))}`);
  assert(!noindex.test(headers.get('x-robots-tag') ?? ''), `${path}: indexing blocked by X-Robots-Tag`);
  for (const tag of tags.filter((entry) => /^<meta[\s/>]/i.test(entry))) {
    const meta = attrs(tag);
    if (/^(?:robots|[\w-]*bot[\w-]*)$/i.test(meta.get('name') ?? '')) {
      assert(!noindex.test(meta.get('content') ?? ''), `${path}: indexing blocked by meta ${meta.get('name')}`);
    }
  }
  if (!SELECTED.includes(path)) return;
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main\s*>/i)?.[1] ?? '';
  assert([...main.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/gi)].some(([, label]) => readable(label)),
    `${path}: missing readable H1 in initial main HTML`);
  assert([...main.matchAll(/(<a\s[^>]*>)([\s\S]*?)<\/a\s*>/gi)].some(([, tag, label]) => {
    const href = attrs(tag).get('href')?.trim() ?? '';
    return /^(?:\/(?!\/)|https?:\/\/[^\s/])/i.test(href) && readable(label);
  }), `${path}: missing a real text link in initial main HTML`);
}

async function check(origin, requireLlms) {
  const request = (path, status, ...types) => get(origin, path, status, types);
  const { text: robots } = await request('/robots.txt', 200, 'text/plain');
  const directives = (name) => [...robots.matchAll(/^\s*([^:#\s]+)\s*:\s*([^#\r\n]*)/gm)]
    .filter(([, key]) => key.toLowerCase() === name).map(([, , value]) => value.trim());
  assert.deepEqual(directives('sitemap'), [`${PUBLIC}/sitemap.xml`], '/robots.txt: expected only the production sitemap');
  assert(directives('host').every((host) => host === PUBLIC), '/robots.txt: unexpected Host');
  assert(directives('user-agent').join(',') === '*' && directives('allow').includes('/') &&
    !directives('disallow').some(Boolean), '/robots.txt: expected the public wildcard crawl policy');

  const { text: xml } = await request('/sitemap.xml', 200, 'application/xml', 'text/xml');
  const urls = sitemapUrls(xml);
  for (const path of SELECTED) assert(urls.has(PUBLIC + path), `/sitemap.xml: missing ${path}`);
  assert(!urls.has(PUBLIC + MISSING), `/sitemap.xml: unexpectedly lists ${MISSING}`);
  for (const canonical of urls) {
    const { pathname } = new URL(canonical);
    checkPage(pathname, canonical, await request(pathname, 200, 'text/html'));
  }

  const { headers } = await request('/about/', 308);
  const location = headers.get('location');
  assert(location && new URL(location, `${origin}/about/`).href === `${origin}/about`,
    `/about/: expected a redirect to /about on the checked origin, got ${location}`);
  await request(MISSING, 404, 'text/html');

  if (requireLlms) {
    const { text } = await request('/llms.txt', 200, 'text/plain');
    const links = [...text.matchAll(/\[[^\]\n]+\]\(\s*<?([^\s<>)]+)>?/g)].map(([, url]) => url);
    assert(links.length, '/llms.txt: expected curated Markdown links');
    for (const url of links) assert(urls.has(url), `/llms.txt: link is not a canonical sitemap page: ${url}`);
  }
  console.log(`Search surface OK: ${urls.size} sitemap pages, robots, initial HTML, redirect and 404${requireLlms ? ', llms.txt' : ''}.`);
}

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--help') {
  console.log(USAGE);
} else {
  let origin;
  try {
    assert(args.length === 1 || (args.length === 2 && args[1] === '--require-llms'));
    assert(/^https?:\/\/[^/?#\\@\s]+\/?$/i.test(args[0]));
    origin = new URL(args[0]).origin;
  } catch {
    console.error(`Expected an HTTP(S) origin and optional --require-llms.\n\n${USAGE}`);
    process.exitCode = 2;
  }
  if (origin) {
    try {
      await check(origin, args[1] === '--require-llms');
    } catch (error) {
      console.error(`Search surface check failed: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
