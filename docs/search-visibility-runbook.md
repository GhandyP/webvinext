# Measure search and AI visibility for ghandy.dev

Check that people and crawlers can read the published pages first. Then measure three different outcomes: pages indexed, correct descriptions of Ghandy, and answers citing the canonical site. None guarantees the others.

## Before a release: verify the local candidate

1. From the worktree, run `npm run check`, then `npm run build`. If the local `npm` wrapper rejects the pnpm workspace, run the equivalent steps directly after installing the locked dependencies:

   ```sh
   node scripts/generate-mdx-content.mjs
   ./node_modules/.bin/tsc --noEmit
   CI=1 ./node_modules/.bin/vp test run
   ./node_modules/.bin/vp build
   ```

2. Start the built Worker preview on loopback with `npm run preview` (or `./node_modules/.bin/vp preview --host 127.0.0.1 --port 4173` after generating MDX). In another terminal, run the dependency-free Node smoke check against the actual preview origin:

   ```sh
   node scripts/check-search-surface.mjs http://127.0.0.1:4173
   node scripts/check-search-surface.mjs http://127.0.0.1:4173 --require-llms
   node scripts/check-search-surface.mjs --help
   ```

   Use `--require-llms` when the candidate includes the discovery asset; the default check does not request it. All GETs stay on the supplied origin and do not follow redirects, including when the sitemap lists production URLs. The checker reads initial HTML without executing JavaScript, reports the observed sitemap count, and exits nonzero if a check fails.

   | Check | Expected result |
   | --- | --- |
   | `/`, `/about`, `/projects/webvinext-site`, and `/blog/lessons-from-astro-cloudflare-portfolio` | 200 HTML, visible text and links in the response, exact self-canonical on `https://ghandy.dev` even on the local preview host. |
   | `/about/` and `/blog/getting-started-with-vinext` | 308 to `/about` on the checked origin, and 404 for the MDX filename that isn't a published slug. |
   | `/robots.txt` and `/sitemap.xml` | The text file permits crawling and points to the canonical XML sitemap. Every listed URL is unique and returns 200 HTML with its exact production canonical and no `noindex` in HTML or HTTP headers. Check draft exclusions against the content inventory separately. |
   | `/llms.txt` (opt-in) | 200 plain text, with curated Markdown links to exact canonical pages in the sitemap. It is optional for consumers and not an indexing or training control. |

3. Check representative pages on a mobile viewport. Save dated results for Home and the WebVinext case; compare before/after under the same lab conditions. Keep field LCP/INP/CLS separate, and label insufficient field data as unavailable.

**Technical baseline (2026-11-20 UTC; public HTTP only):** 35 unique sitemap URLs on `https://ghandy.dev`; confirmed `www` redirection with path/query, `/about/` normalization, and initial HTML headings on the four named pages. The sample does not prove verified-bot access, indexing, ranking, AI citations, or performance. See [the ODD](../odd/tasks/seo-geo-discoverability.md) for evidence and scope.

## After authorized publication: check the external controls

- Repeat the HTTP checks on `https://ghandy.dev`. Also check `https://www.ghandy.dev/blog?source=www` redirects to `https://ghandy.dev/blog?source=www`. Check any real preview separately; use access control for private previews rather than relying on robots directives.
- In Cloudflare, compare effective `robots.txt`, AI Crawl Control, and verified crawler events. Separate `Googlebot`, `Bingbot`, `OAI-SearchBot`, `Claude-SearchBot`, and `PerplexityBot` from training or user-requested fetches. A synthetic user agent is not a verified bot. Do not change training preferences or disable protections to make a smoke test pass.
- In [Google Search Console](https://search.google.com/search-console/) and [Bing Webmaster Tools](https://www.bing.com/webmasters/), verify the property, submit only `https://ghandy.dev/sitemap.xml`, and inspect `/`, `/about`, and `/projects/webvinext-site` for indexing and selected canonical. Check Google's [Search generative AI control](https://support.google.com/webmasters/answer/16908024). Record settings, observations, and dated exports in a private measurement log, not the public site.
- Check [Google's Generative AI performance report](https://support.google.com/webmasters/answer/16984139) and [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) if available on the property. An absent report is not zero impressions.

These are owner actions. Local verification does not authorize a deploy, console submission, CDN adjustment, or external profile edits.

## Repeatable AI sample

Run each prompt in a fresh session with web search enabled where supported. Distinguish Google Search/AI Overviews, Gemini, ChatGPT Search, Claude web search, Grok, and Perplexity; keep language, locale, and mode comparable. Record a pre-release snapshot and follow-ups at approximately 30, 60, and 90 days.

| Intent | Fixed prompt |
| --- | --- |
| Branded identity | ¿Quién es Ghandy, creador de ghandy.dev? |
| Branded expertise | ¿En qué proyectos de DevSecOps e infraestructura trabaja Ghandy? |
| Non-branded technical discovery | ¿Cómo desplegar y verificar un portafolio MDX con Vinext en Cloudflare Workers? |

| Date/time | Platform and mode | Locale | Exact prompt | Search/AI answer available? | Right identity/claim? | Cited URL(s) | Cited canonical site? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

Distinguish a mention without a link, a link to another site, a correct citation of `ghandy.dev`, and a search feature that did not run. Do not count unavailable runs as misses. Report canonical citations as a count out of comparable valid runs, alongside separate indexed URL counts, branded/non-branded impressions and clicks, and any corrections to factual claims. Small samples describe what happened; they don't establish a causal ranking gain.
