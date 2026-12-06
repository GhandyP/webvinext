# SEO/GEO verification handoff

Verification status, not release approval. The implementation is on `feat/seo-geo-discoverability` through `b300840`; documentation is tracked separately. See [the ODD evidence log](../odd/tasks/seo-geo-discoverability.md).

## T1 — Mobile lab baseline (verified locally)

The built Worker passed the HTTP search-surface check for 35 canonical URLs, including robots, initial HTML, redirects, the missing-slug response, and `llms.txt`. On 2026-12-01, Brave measured LCP of 1,592 ms on `/` and 1,476 ms on `/projects/webvinext-site`; both had CLS 0 and no horizontal overflow at 390 CSS px. See L18 in the ODD for timing details and conditions. This was one loopback sample per route, with external requests blocked. INP and field metrics were not measured.

## T3 — Independent JSON-LD runtime verification (blocked)

- Candidate: `b300840c846eed7a8a73fc3dd6e297809f8dbf05` (implementation `8dc80ac` plus a test-only follow-up). Baseline: `79104745e20b0858db950ab677e4090448fa5de6`.
- Existing evidence: local typecheck and 57 tests passed; the parent observed JSON-LD and the byline in built HTTP responses. Native review of `8dc80ac` was approved and acknowledged (`review-9e2aa42be5eb715f`). Do not replay that review.
- Zero independent runtime tests ran. The verifier requires that it create both fresh scratch copies, prohibits dependency installs even offline, and did not accept the parent-provisioned copies. The owner authorized resuming on 2026-12-01. The diagnostic for an alternate permitted setup did not return evidence: the runner reported unconfirmed cleanup and quarantined its capacity. Resume only with a permitted, available verifier. This does not reopen the acknowledged native review.

Once these prerequisites are met:

1. Generate MDX, run TypeScript and the full test suite, and build the candidate.
2. Run the focused structured-data tests in `TZ=UTC` and `TZ=America/Lima`. Compare rendered non-pilot dates against the baseline in both zones and confirm the pilot's visible dates stay aligned with UTC.
3. Start the built Worker on loopback and run `node scripts/check-search-surface.mjs <loopback-origin> --require-llms`. In the initial HTML, assert one valid JSON-LD block and one exact canonical on both `/about` and `/blog/lessons-from-astro-cloudflare-portfolio`. Verify the shared `https://ghandy.dev/about#person` identifier, profile links, visible pilot byline and dates, and the absence of pilot attribution on a non-pilot post.
4. Record the observed exit codes and results before closing T3. A durable built-HTTP regression check is a non-blocking follow-up from `R3-001`.

## T6 — Owner-led external checks

Only read-only readiness is authorized. Publishing, submitting a sitemap, editing accounts, and changing crawler or training settings require separate authorization.

### Read-only snapshot — 2026-12-01 UTC

| Surface | Observed | Not established |
| --- | --- | --- |
| Cloudflare | The connected API can read the active `ghandy.dev` zone and its Bot Management configuration. `ai_bots_protection`, `content_bots_protection`, and `crawler_protection` returned `disabled`; `is_robots_txt_managed` returned `false`. | Permission to change settings, verified crawler traffic, and whether other edge rules affect it. |
| Public crawling | `/robots.txt` returned 200 with a wildcard allow and the production sitemap URL. The sitemap contained 35 unique canonical-host URLs and 34 `lastmod` entries. `/about/` returned 308; the tested `www` URL redirected to the canonical host and preserved the path and query. | Index coverage, crawl frequency, verified bot access, and treatment of remote previews. |
| Worker previews | The read-only Worker Subdomain API reported `enabled: false` and `previews_enabled: true` for `app-router-cloudflare`, consistent with `preview_urls: true` in the candidate configuration. | Whether any specific preview exists or is publicly accessible, how it is indexed, and whether it has access control. No preview was created or probed. |
| Release gap | The live About and pilot article had self-canonicals but no JSON-LD; `/llms.txt` returned 404. These differ from the locally built candidate. | Deployment readiness against the intended release branch, and any effect on indexing or citations. |
| Google and Bing | No authenticated property access was confirmed from this session; no submissions or inspections were performed. | Property roles, indexing reports, and AI-discovery metrics. |

The two parallel readiness explorers timed out during startup and returned no findings. No authenticated Google or Bing property access was demonstrated. A direct public GitHub API read for `GhandyP` returned HTTP 403; its backlink was not verified. LinkedIn and X were not inspected. None of these outcomes establishes that a backlink is missing.

### Owner actions, in order

1. Confirm access to the `ghandy.dev` property in [Google Search Console](https://search.google.com/search-console) and the canonical site in [Bing Webmaster Tools](https://www.bing.com/webmasters). Record the available reports and the current index coverage for Home, About, and the two pilot detail routes. Do not infer a missing role from the lack of an authenticated connector here.
2. In Cloudflare, review AI Crawl Control, Security Events, and the remote-preview access/indexing policy. Use verifiable crawler classifications and observed traffic, not a spoofed user agent. Keep the current policy unchanged until the owner decides separately on search and model-training access.
3. If the owner approves a release, select and verify the integration candidate before deploy; do not assume the isolated SEO branch includes concurrent runtime or UX work. After release, check the canonical domain, its redirects, `/llms.txt`, and the rendered JSON-LD. Then submit only `https://ghandy.dev/sitemap.xml` if separately approved and record URL inspection results.
4. Verify public profile consistency and backlinks before proposing any edits. Use the [measurement runbook](search-visibility-runbook.md) to capture the starting point and compare 30/60/90-day results without claiming causal lift from a small sample.
