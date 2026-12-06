# SEO/GEO discoverability for ghandy.dev
Objective: grow accurate discovery of Ghandy's personal portfolio; protect the SEO already in place, then make identity and original work easier to verify and cite.
Status: local implementation authorized; external changes are not. Branch: `feat/seo-geo-discoverability` from `f4fbc48`. Delivery: ask-on-risk; checks: Vitest, TypeScript, and built Worker HTTP.

## Specs

The quotes below are the user's requested inputs. The scoped implementation proposals and checks are in L3–L4; they do not authorize release or external account changes.

- **S1 · Crawler access and HTML.** “Asegúrate también de que tu CDN, firewall o plugins de seguridad no los bloqueen. El contenido debe ser legible sin depender mucho de JavaScript (muchos crawlers de IA no ejecutan JS bien).” “Puedes bloquear los bots de entrenamiento (como GPTBot) si no quieres que usen tu contenido para entrenar modelos, sin afectar la aparición en búsquedas.”
- **S2 · Search fundamentals.** “Google y Bing deben indexar tus páginas (envía sitemap en Google Search Console y Bing Webmaster Tools).” “Ten un sitio rápido, seguro (HTTPS), con buena estructura y datos estructurados (schema.org: Organization, Person, FAQPage, etc.).”
- **S3 · Citeable content.** “**Respuesta primero**: Empieza cada sección importante con la respuesta directa (40-140 palabras) y luego desarrolla.” “Publica contenido original (estudios propios, casos reales, cifras actualizadas). Esto pesa mucho más que texto genérico.” “Mantén el contenido actualizado.”
- **S4 · Entity and authority.** “Usa el mismo nombre, descripción y datos en todas partes (consistencia de entidad).” “Consigue menciones en medios, blogs de autoridad, listas “mejores de…”, podcasts, entrevistas y foros (Reddit se cita bastante).”
- **S5 · Personal site first.** “**Si te buscan a ti como persona**: prioriza LinkedIn optimizado, web personal con biografía clara y expertise, menciones en medios, apariciones en podcasts/YouTube y consistencia de nombre.”
- **S6 · Measure and iterate.** “Anota quién aparece, qué fuentes citan y ajusta.” Examples as provided:
  - “¿Quién es [tu nombre]?”
  - “Mejores [tu profesión/servicio] en [ciudad/nicho]”
  - “Recomiéndame [lo que ofreces]”

- **S7 · Optional public discovery document.** “igual crea un llms.txt que es mejor que sobre a que falte y cualquier documento que pueda ser util para el objetivo pero terminar el odd entonces :)”

## Tasks

- [x] **T1 · P0 / S1–S2** — Protect crawler access, canonical redirects, preview separation, and initial HTML. Local HTTP contract and mobile lab baseline verified (L18). External preview and Cloudflare audit remain in T6. Implementation commit: `82dc5f0`.
- [x] **T2 · P0 / S2–S3** — Verify the sitemap against the built route inventory and remove unsubstantiated revision dates. Verified: 35 unique canonical URLs over HTTP, 3 `lastmod` entries, and a draft-exclusion fixture. Commit: `82dc5f0`.
- [ ] **T3 · P1 / S2, S4–S5** — Connect `/about` to visible article authorship with JSON-LD. Parent HTTP checks and native review passed; independent runtime verification reopened at the owner's request but blocked pending a permitted, available verifier (L19). T3 is not fully verified. Commits: `8dc80ac`, `b300840` (test only).
- [x] **T4 · P1 / S3, S5** — Prepare an evidence-first WebVinext case. Verified: case and related links on built Worker; About links back in `8dc80ac`. Case commit: `7910474`.
- [x] **T5 · P2 / S2, S6** — Write the search/AI measurement runbook and capture the HTTP baseline. Verified: runbook and observed HTTP baseline; authenticated metrics remain in T6. Commit: `3b911bc` (checker instructions: `82dc5f0`).
- [ ] **T6 · P2 / S4–S6** — Hand off verified crawler/preview controls, indexing consoles, platform measurement, and external profile alignment. Route: owner-led and external. Read-only readiness snapshot recorded (L19); execution remains blocked on separate access and release/account authorization. Commit: —
- [x] **T7 · P2 / S7** — Serve `/llms.txt` as plain text with a curated set of proven canonical URLs. Verified: built Worker returned 200 `text/plain`, with seven links in the canonical sitemap. Commit: `7910474`.

## Log

### L1 — Original request (verbatim)

~~~~text
mira este texto es unas recomendaciones para mejorar mi web y quiero que las uses y si tienes mas las idea , elemento , estructuras y metodos para mejorar mi web mejora y crees un odd para agregarlos a mi web que esta en este repo "**Para aparecer en las respuestas de Google, Gemini, ChatGPT, Claude, Grok y otras IAs cuando alguien te busca**, necesitas trabajar tanto el SEO tradicional como la optimización para motores generativos (GEO o AEO). No hay un formulario ni pago directo que te meta en las respuestas: las IAs se basan en lo que encuentran en la web (índices de búsqueda + datos de entrenamiento) y eligen fuentes claras, confiables y citables.

Aquí tienes una guía práctica y actualizada:

### 1. Abre la puerta a los rastreadores (lo más básico y que mucha gente bloquea sin darse cuenta)
Si los bots no pueden leer tu sitio, no existes para ellos.

- Revisa tu archivo `robots.txt` y permite explícitamente:
  - **OAI-SearchBot** → ChatGPT (búsqueda)
  - **Googlebot** y **Google-Extended** → Google AI Overviews y Gemini
  - **Claude-SearchBot / ClaudeBot / Claude-User** → Claude
  - **PerplexityBot** → Perplexity
  - **Bingbot** → ayuda a ChatGPT y Copilot

Puedes bloquear los bots de entrenamiento (como GPTBot) si no quieres que usen tu contenido para entrenar modelos, sin afectar la aparición en búsquedas.  
Asegúrate también de que tu CDN, firewall o plugins de seguridad no los bloqueen. El contenido debe ser legible sin depender mucho de JavaScript (muchos crawlers de IA no ejecutan JS bien).

### 2. SEO clásico sólido (sigue siendo la base)
- Google y Bing deben indexar tus páginas (envía sitemap en Google Search Console y Bing Webmaster Tools).
- Gemini y los AI Overviews de Google se apoyan mucho en el índice de Google.
- ChatGPT usa mucho Bing.
- Ten un sitio rápido, seguro (HTTPS), con buena estructura y datos estructurados (schema.org: Organization, Person, FAQPage, etc.).

### 3. Escribe contenido “citable” (la clave del GEO)
Las IAs prefieren fragmentos claros que puedan copiar o resumir con confianza:

- **Respuesta primero**: Empieza cada sección importante con la respuesta directa (40-140 palabras) y luego desarrolla.
- Usa subtítulos formulados como preguntas reales de la gente.
- Incluye datos concretos, estadísticas, tablas, listas y citas de fuentes confiables.
- Crea secciones de FAQ bien respondidas.
- Publica contenido original (estudios propios, casos reales, cifras actualizadas). Esto pesa mucho más que texto genérico.
- Mantén el contenido actualizado.

Estudios (como el de Princeton/GEO) muestran que añadir citas, estadísticas y citas textuales puede subir la visibilidad en respuestas de IA entre un 25-40 %.

### 4. Construye tu “entidad” y autoridad fuera de tu web
Las IAs confían más en lo que dicen de ti **otras fuentes** que en tu propio sitio.

- Crea o reclama perfiles consistentes: LinkedIn (muy importante), Google Business Profile (si aplica), Crunchbase, directorios de tu sector, Wikidata, etc.
- Usa el mismo nombre, descripción y datos en todas partes (consistencia de entidad).
- Consigue menciones en medios, blogs de autoridad, listas “mejores de…”, podcasts, entrevistas y foros (Reddit se cita bastante).
- Si eres suficientemente notable, apunta a una página de Wikipedia.
- **Para Grok específicamente**: ten presencia activa y relevante en X (Twitter), ya que se nutre mucho de ahí.
- Obtén reseñas y menciones en sitios de reseñas si ofreces productos/servicios.

### 5. Estrategia personal vs. de marca/negocio
- **Si te buscan a ti como persona**: prioriza LinkedIn optimizado, web personal con biografía clara y expertise, menciones en medios, apariciones en podcasts/YouTube y consistencia de nombre.
- **Si es tu negocio o marca**: enfócate en páginas de servicios, comparativas, “mejores X para Y”, casos de éxito y presencia en directorios/reseñas.

### 6. Mide y ajusta
Prueba regularmente en cada plataforma preguntas como:
- “¿Quién es [tu nombre]?”
- “Mejores [tu profesión/servicio] en [ciudad/nicho]”
- “Recomiéndame [lo que ofreces]”

Anota quién aparece, qué fuentes citan y ajusta.

### Resumen de prioridades (haz esto primero)
1. Permite los crawlers correctos.
2. Ten un sitio indexado y bien estructurado.
3. Publica contenido con respuestas claras + datos + FAQs.
4. Consigue menciones en sitios de autoridad y perfiles consistentes.
5. Mantén todo actualizado y mide.

No hay garantías al 100 % (las IAs cambian y priorizan fuentes diversas), pero quien aplica esto de forma consistente aumenta mucho las probabilidades de aparecer. Es un trabajo de medio-largo plazo, igual que el SEO tradicional, pero con más énfasis en claridad, datos verificables y autoridad externa.

Si me dices si eres una persona (profesional, creador, etc.) o un negocio y en qué nicho estás, te puedo dar pasos más específicos."
~~~~

### L2 — Baseline: what is already working and what is missing

Local reference: `/home/ghandy/Documents/webvinext`, working copy of `docs/website-profile-blueprint`. Public HTTP sampled `ghandy.dev` on 2026-11-20 UTC, via unauthenticated GET, redirects inspected without following, headings/canonicals read from returned HTML without executing JavaScript.

| Area | Observed evidence | Implication |
| --- | --- | --- |
| Discovery | `/robots.txt` returned 200, `User-Agent: *`, `Allow: /`, canonical sitemap reference. `/sitemap.xml` returned parseable XML with 35 unique URLs on `https://ghandy.dev` and 34 `lastmod` entries. Source: `app/robots.ts`, `app/sitemap.ts`. | Don't rebuild or duplicate allow rules that already work. This doesn't prove that verified crawlers can pass the edge or that any URL is indexed. |
| Canonical and HTML | `/`, `/about`, `/projects/webvinext-site` and `/blog/lessons-from-astro-cloudflare-portfolio` returned 200 with their own canonical and an H1 in the initial HTML. `/about/` returned 308 to `/about`; `www` root and `/blog?source=www` returned 301 to the canonical host, preserving the tested path and query. A deliberately missing blog slug returned 404 with `noindex`. | Preserve these behaviors. Use slugs from frontmatter, not filenames: `content/blog/getting-started-with-vinext.mdx` publishes as `lessons-from-astro-cloudflare-portfolio`; the filename-based URL returns 404 and isn't evidence of a broken listed article. |
| Identity and metadata | Canonicals and social metadata already exist in `lib/seo.ts` and route metadata. No JSON-LD was found in the app source or the sampled Home, About, and WebVinext HTML. `README.md` associates Ghandy with Martín Prieto; `lib/site-config.ts` links LinkedIn, GitHub and X. | Verify the public name and profile ownership before encoding identity aliases. Add structured data where it describes real visible content, not site-wide boilerplate. |
| Content and coverage | MDX is compiled by `scripts/generate-mdx-content.mjs`. `lib/content/loader.ts` filters blog drafts but includes all valid project statuses; `lib/content/schema.ts` distinguishes `active`, `completed`, `archived`, and `wip`. Project dates flow into `lastmod`; accuracy as a substantive modification date was not verified. | Audit indexability deliberately; don't treat WIP/archived as automatically private, low quality, or duplicative. Don't invent freshness or purge URLs by status. |
| Infrastructure | `worker/index.ts` serves Vinext through Cloudflare; `wrangler.jsonc` enables preview URLs and sets the custom domain. The `www` redirect is external per `README.md`. | Local built Worker checks, production HTTP, and verified bot/account data are distinct. Preview indexing, edge bot policies, Search Console/Bing coverage, mobile field performance, and AI citations were not measured. |

### L3 — What to adopt, adapt, or skip

| Access purpose | Proposed handling |
| --- | --- |
| Google Search, AI Overviews and AI Mode | Keep `Googlebot` able to crawl eligible public pages. Check the property's [Search generative AI setting](https://support.google.com/webmasters/answer/16908024) when the owner has access. `Google-Extended` is **not** the AI Overviews switch. |
| ChatGPT, Claude, Perplexity, Bing/Copilot search | Verify public access for `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, and `Bingbot`; existing wildcard rules suffice if nothing at the edge supersedes them. Treat each provider independently rather than assuming Bing covers ChatGPT. |
| Model training and separate Gemini use | `GPTBot` and `ClaudeBot` are training crawlers. `Google-Extended` covers future Gemini training and grounding in Gemini Apps/Vertex AI under Google's documented policy. Leave the current policy unchanged in this roadmap; log the owner's decision separately before modifying it. |
| User-initiated fetches and Grok | `ChatGPT-User`, `Claude-User`, and `Perplexity-User` are not the search crawlers. Check each provider's access semantics rather than assuming the same robots rules apply. xAI documents Web Search and X Search separately; a technical post on X can distribute the case, not guarantee a Grok citation. Do not guess a Grok crawler name. |

- Use short direct answers and meaningful headings when helpful; don't impose a word count or turn every section into a question. Use original evidence before adding more pages. The [GEO study](https://arxiv.org/abs/2311.09735) reports benchmark-specific gains, not a forecast for this site.
- Keep FAQ as visible editorial content only when real questions justify it. [Google deprecated FAQ rich results in May 2026](https://developers.google.com/search/updates); neither `FAQPage` nor `llms.txt` is an implementation requirement. Google documents no special AI-specific markup.
- Prioritize the person, not a fictional business entity; do not add `Organization`, `LocalBusiness`, city pages, mass-generated FAQs, Wikipedia projects, or paid mentions by default. If Spanish and English variants are ever offered, use real equivalent pages with their own routes and reciprocal `hreflang`; don't generate alternate pairs for a mixed catalog.

### L4 — Implementation briefs and proof

**T1 — Preserve crawl and rendering.** Start with an HTTP smoke check against the built Worker from `npm run build` and `npm run preview`. Verify Home, About, project and blog detail, one missing slug, `robots.txt`, and `sitemap.xml`. Assert initial HTML contains meaningful visible text and real links without JavaScript; check one self-canonical per indexable HTML page, status, `noindex`/`X-Robots-Tag`, content type and redirect targets. After an authorized release, repeat on the canonical domain and test the `www` path/query and one trailing-slash variant; verify a real remote preview separately if one exists. Privacy requires access control, not `robots.txt` or `noindex`; for a public preview that should not be indexed, verify its own policy does not leak to production. Review Cloudflare AI Crawl Control, managed robots and security events with the owner; only consider scoped changes if verified bot traffic is actually denied. A curl user-agent string does not prove bot access. Do not disable protections globally. Record a mobile lab baseline for Home and the pilot. Keep LCP/INP/CLS field data distinct from lab measurements, and record insufficient field data instead of inferring real-user results.

**T2 — Align sitemap with publishable URLs.** Work in `app/sitemap.ts` and `lib/content/loader.ts` only as evidence requires. Reconcile sitemap entries with frontmatter `slug`, route HTTP 200, linkability, no indexing restrictions, and exact canonical. Add a reproducible check over the built sitemap; include explicit proof that drafts stay out. Review near-duplicate families before proposing consolidation (e.g. the `ventas-leads-alto-valor-pymc` and `general-high-value-leads-pymc` content files); confirm equivalence before changing any canonical or redirect. Use permanent redirects only for approved equivalent replacements, and never change URLs just to insert keywords. Keep `lastmod` only when a trustworthy substantive change date exists (`updatedDate` where applicable); never stamp build time. Don't use `<priority>`/`<changefreq>` as ranking levers. See [Google's sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

**T3 — Establish one public identity.** Use `content/about.mdx`, `app/about/page.tsx`, `app/blog/[slug]/page.tsx` and the existing site config/SEO helpers as appropriate. Keep `/about` at its current URL and introduce the person, areas of work and evidence links before adding markup. Model `ProfilePage` with a `Person` and stable `https://ghandy.dev/about#person` ID; use only confirmed public profile URLs in `sameAs`, and add the personal-name association to public copy/markup only after confirming how the owner publishes it. For one attributable blog post, use `BlogPosting` with the same author identity, an author link visible in HTML, and matching dates. Verify that JSON-LD parses from the returned HTML, matches the visible claims, safely serializes text, and uses the canonical origin. Check existing metadata stays intact. `WebSite` on Home or breadcrumbs on detail pages are follow-ons only if they clarify navigation/identity; don't reopen the current Home redesign for markup alone.

**T4 — Ship one reference worth citing locally.** Start with `content/projects/webvinext-site.mdx` at `/projects/webvinext-site`: short answer (what was built and for whom) → architectural decision and trade-off → claim/evidence table → how to reproduce → limits and related reading. Use public commit permalinks for the MDX generator, content validation and Worker; link test/deployment or performance evidence only when you can reproduce it and date it. Label the work as a personal project. Add visible cross-links to `/about` and, if useful, the Astro retrospective via its actual slug; the case explains **what was built**, a distinct how-to can explain **how to reproduce it** if the existing content doesn't answer that question. Verify the body/list/links are present in server HTML and the project remains reachable from the catalog. Next candidate: one PyMC project with reproducible notebook/code, data provenance, assumptions and limitations; label sample or synthetic data explicitly. Don't republish imported private profile notes or invent credentials, customer claims, metrics, or production use (`PRODUCT.md`). Coordinate with the existing UX, content presentation, project discovery and Vinext upgrade plans in `odd/tasks/`; don't duplicate their source tasks or mix their working-tree changes into this slice.

**T5 — Measure discovery and correctness separately.** Make a small maintainer runbook and record a before snapshot: date, platform/model, search-enabled mode, locale, exact query, correct identity or not, cited URL(s), and whether `ghandy.dev` was cited. Use a fixed set that includes identity (“¿Quién es Ghandy, creador de ghandy.dev?”), expertise (“¿En qué proyectos de DevSecOps e infraestructura trabaja Ghandy?”), and a non-branded discovery query (“¿Cómo desplegar y verificar un portafolio MDX con Vinext en Cloudflare Workers?”). Track each of Google Search/AI Overviews, Gemini, ChatGPT Search, Claude with web search, Grok and Perplexity as separate surfaces; log unavailable features as unavailable, not as zero visibility. In Search Console and Bing Webmaster Tools, after owner verification, submit only the canonical sitemap and inspect canonical selection and coverage for `/`, `/about` and the pilot case. Compare 30/60/90-day changes in index status, branded/non-branded impressions and clicks, and correct-identity and canonical-citation counts against comparable valid runs. Use Google's [Generative AI performance report](https://support.google.com/webmasters/answer/16984139) and [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview/) if the properties expose them. Track tiny samples as observations, not causal lift. No tracker script is needed for this first pass.

**T6 — Create one external path back to the evidence.** Verify LinkedIn and GitHub use the agreed public identification and link back to the canonical site. Consider an X technical walkthrough linked to the concrete case with a reproducible takeaway. Favor a genuine community reference or collaboration over directory volume. For every external change, retain the public URL and check reachability/identity; account edits, submissions and outreach remain with the owner.

**Verification and delivery boundary.** For app changes, observe a focused RED/GREEN check for each changed rule and preserve existing behaviors exercised through shared metadata or loading helpers. Then run `npm run check`, build, and check the local Worker responses. Keep work units separate (crawl contract, sitemap policy, identity, editorial pilot and operations); `ask-on-risk` if a later requested publication crosses the review budget. This planning pass does not authorize deploy, remote preview, DNS, WAF, account updates, or public content changes.

**Primary sources.** [Google Search and AI features](https://developers.google.com/search/docs/appearance/ai-features) · [Google's AI optimization guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) · [Google-Extended](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers#google-extended) · [ProfilePage](https://developers.google.com/search/docs/appearance/structured-data/profile-page) · [OpenAI crawlers](https://developers.openai.com/api/docs/bots) · [Anthropic crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) · [Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) · [xAI Web Search](https://docs.x.ai/developers/tools/web-search) and [X Search](https://docs.x.ai/developers/tools/x-search) · [Cloudflare AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/features/manage-ai-crawlers/) and [managed robots.txt](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/).

### L5 — Local tooling evidence

- Documented `npm run check`: exit 1 before TypeScript or Vitest. Launcher output: `This project is configured to use pnpm because /home/ghandy/Documents/webvinext/package.json has a "packageManager" field`. No package scripts or dependencies were changed.
- Equivalent baseline from installed tools: `node scripts/generate-mdx-content.mjs && ./node_modules/.bin/tsc --noEmit && CI=1 ./node_modules/.bin/vp test run` exited 0 (TypeScript passed; 56 tests passed in six files). This verifies the working snapshot, not an SEO implementation candidate.
- Build, local Worker preview, and authenticated indexing/citation checks were not run for this planning-only change. If the same launcher blocks build/preview in T1, generate MDX and run the corresponding installed `vp build` / `vp preview` commands defined in `package.json`; record the actual result.

### L6 — Local implementation authorized

> igual crea un llms.txt que es mejor que sobre a que falte y cualquier documento que pueda ser util para el objetivo pero terminar el odd entonces :)

Selection: **Implementar el ODD localmente**. Build and verify T1–T5 and T7 locally; do not deploy, upload a remote preview, touch Cloudflare or external accounts, or change preferences for AI training. T6 names what must be handed off, not delivered in this worktree. S7 intentionally adds an optional file; the Google eligibility guidance in L3 still holds.

The source work is isolated in a same-clone worktree based on `f4fbc48`; the in-flight migration, visual changes and editorial worktrees are not part of this candidate. Preserve `/about`, the configured crawler rules, and the existing canonical slugs. Use the public name `Ghandy` consistently; do not introduce an unconfirmed legal-name alias or author assertion for every MDX post.

Expected slices: T1 local HTTP contract and T2 sitemap (~200–300 authored changed lines together); T3 identity (~200); T4 WebVinext case (~100); T5/T7 runbook and static index (~150). These are review forecasts, not hard line limits or review authorizations. The authored total is expected to exceed about 400 lines; separate slices before any later requested publication.

S7 proof: a real GET from the built Worker returns `200 text/plain` at `/llms.txt`. Use the [llms.txt proposal](https://llmstxt.org/) structure (name, short description, Markdown links). Each entry points to an existing public page on the canonical origin; do not include internal notes, owner data, aliases, or draft URLs. Keep it a helpful map, not an indexing promise. The supporting document is a maintainer runbook, not more public landing pages.

### L7 — Engram incident, separate from site work

> crea un subagente para que acomode lo que pasa en el engram de esta conversacion y continua con el plan

Engram context, scoped search, and doctor timed out before returning any data. The local ODD is canonical; the old mirror (5140) is a planning snapshot, not the current implementation checklist. Mirror pending. A bounded child is diagnosing the transport/mirror without writes or service maintenance; the authorized site work continues independently.

Dependency setup: offline isolated-store install failed with the missing pinned `pnpm-10.32.1` package; online `pnpm install --frozen-lockfile` with the same isolated store exited 0. No package or lockfile changes were authorized.

### L8 — Local work-unit evidence

- T5: added `docs/search-visibility-runbook.md`. Checked the ODD reference, actual prior HTTP baseline and caveats, prompt/log template, 30/60/90-day comparisons and owner boundaries. No external metrics were fabricated; T6 covers those owner actions. Commit: `3b911bc`.

### L9 — Resume from the local feature branch

> continua

Recovered `feat/seo-geo-discoverability` in `/tmp/webvinext-seo-geo` from `3b911bc`. The earlier HTTP checker child was interrupted before any tool calls in the vanished worktree; the Engram diagnostic child timed out at startup. Engram subsequently answered context and scoped search, recovering the older plan; no service restart or maintenance was performed. The feature-branch file is authoritative.

Baseline (Vinext 0.0.31; not the competing runtime migration): TypeScript, 42 tests and built Worker passed. Local HTTP established 35 unique sitemap URLs, 34 `lastmod` entries, `/about/` → `/about` (308), server HTML on key routes, expected missing-slug 404, and `/llms.txt` RED (404). Focused discovery Vitest RED: three failed, one passed; the draft/date test fixture referenced a missing helper, invalid project `updatedDate` was previously stripped, and `public/llms.txt` did not exist. Replace the draft/date helper assertion with public sitemap-route coverage rather than exposing a helper for tests. Keep the four near-duplicate project families and all project slugs unchanged; no approved replacements.

### L10 — Bounded source work resumed

- T1 and T2 workers completed their disjoint units. T1 added `scripts/check-search-surface.mjs` and documented it; help exits 0, invalid invocation exits 2, syntax checks pass. T2 removes inferred dates without changing inventory, and tests an actual loader draft fixture. Worker observed RED (4 failed, 5 passed), GREEN (9/9). Parent observed 10/10 across sitemap and llms tests. Built proof remains open for both.
- T3 started after both writers finished (`mwwyoq21-3-eyaz`). The earlier parallel attempt did not start due to bracket-path overlap. The first T3 execution added tests but collected zero (`.test.tsx` is outside the suite glob). Renamed the test to `.test.ts` (it uses no JSX) without changing shared test discovery. Continued the same worker as `mwwys1g7-4-gg8k`; worker then observed RED (3 failed, 1 passed) and GREEN (4/4). About and the single Astro retrospective now share the public Ghandy identity, with safe JSON-LD serialization. A differential check compared stdout, stderr and exit status of the unchanged non-pilot date formatting behavior against the base in UTC and America/Lima; it matched. Risks: item 2 (HTML script embedding) and item 3 (shared date formatting). Independent verifier `mwwyvind-5-bmx0` and integrated job-2 are in flight. Initial RDD assessment on the combined unstaged candidate could not assess undeclared untracked files; no review was started. Reassess each exact committed slice at its review boundary, not the mixed worktree.
- T7: isolated `tests/llms.test.ts`; focused RED observed (exit 1, missing `public/llms.txt`), then wrote the static map with seven canonical HTML links. Focused GREEN (1/1), build exited 0, and `cmp public/llms.txt dist/client/llms.txt` passed. The individual preview attempt announced loopback readiness but its `GET /llms.txt` timed out (job-1 exit 1); no HTTP pass claimed and no automatic retry. Actual HTTP still needs the planned full-candidate check after integration.
- T4: drafted the personal project case with three source permalinks, deployment limits and a reproducible local workflow. All three pinned paths exist at the cited commit; local slug and cross-links passed structural check. Keep T4 open until generated MDX and the public HTTP candidate are verified.

### L11 — Integrated verification and slice boundaries

- Local SEO/GEO delivery slices build on `f4fbc48`: docs `3b911bc`, HTTP and sitemap `82dc5f0`, case and llms `7910474`, profile and byline `8dc80ac`, then the test-only `b300840`. Do not treat the whole branch's diff from `origin/main` as one SEO/GEO slice.
- The first integrated HTTP check failed because the robots parser compared the captured directive name rather than its value. After fixing the destructuring, the checker passed on the built Worker with `--require-llms`: 35 canonical pages, robots, initial HTML, 308, 404, and seven llms links. The built sitemap had three `lastmod` entries. MDX generation, typecheck, 56 tests, and build passed; the build emitted Vite configuration and dynamic-import warnings. No mobile lab or field data was collected.
- Built HTML showed one `ProfilePage` and one pilot `BlogPosting` on their respective routes, a shared `https://ghandy.dev/about#person` ID, the visible pilot byline, no attribution on one non-pilot, and case permalinks and cross-links. Native review of `8dc80ac` was approved and acknowledged (`review-9e2aa42be5eb715f`); R3-001 is nonblocking and proposes durable built-HTTP assertions. The independent verifier passed source inspection but copied dependencies twice unsuccessfully (150 s and 600 s timeouts); tests, build, and HTTP never ran in that attempt.
- The test-only `b300840` adds a JSON-LD delimiter/Unicode round-trip probe. Parent typecheck and 57 tests passed; the five focused tests also passed in a commit archive with symlinked installed dependencies. Native assessment did not require review for the test-only slice. The second verifier (`mwwzvkjt-2-qnp3`) found no source defect but could not use dependency symlinks under its isolation rules, and copying was ruled out after the original timeouts. Zero tests ran independently; the parent checks do not replace them. Do not retry either setup or rerun the closed native review. The separate T1 mobile baseline is in progress. Nothing was pushed, deployed, or changed in external accounts.

### L12 — Mobile baseline attempt

- The explorer (`mwwzypvk-3-o7wx`) could read the performance skill but had no browser or execution tool. The parent started the existing build's loopback preview on port 4184 and submitted a Playwright probe for `/` and `/projects/webvinext-site`: fresh 390 × 844 mobile contexts, DPR 2, no throttling, and non-preview requests blocked. Playwright timed out at 60 s without reporting any measurements. The preview job was stopped. No retry; no LCP, CLS, navigation timings, overflow, INP, or field data recorded.
- After the user asked to finish, a separate local Chromium/CDP attempt (`job-3`) failed before starting Chromium: the loopback preview did not answer its `/robots.txt` readiness probe within the bounded wait. The process was stopped in cleanup. No metrics were collected and this attempt was not retried.

### L13 — Provision independent runtime verification

- `job-2` exported exact candidate `b300840c846eed7a8a73fc3dd6e297809f8dbf05` to `/tmp/webvinext-seo-verify-PDWyw5`. `CI=1 pnpm install --offline --frozen-lockfile --package-import-method=copy` exited 0; the scratch directory has its own dependencies, not a copy or a symlink of the live worktree's `node_modules`. Independent verifier `mwx0fyz9-4-sahg` reported that it also requires a separately provisioned archive of `7910474`. It ran zero tests. The subsequent request covers T1 only; no new T3 verification was started.

### L14 — T1 fixed-port measurement attempt

- `job-4` served `/robots.txt` with HTTP 200 on the built Worker's loopback port 4184, so preview readiness no longer blocked the attempt. Local Chromium 156.0.8078.79 did not expose its DevTools port within the 12 s startup bound (`RuntimeError: No Chromium CDP port`; job exit 1). Neither route was measured. The preview was stopped by cleanup. T1 is still open for a working local browser runner; prior HTTP evidence remains valid.

### L15 — Parallel work while browser diagnostics are separate

- The user is diagnosing browser availability in another Pi session; do not operate on browsers or their profiles here. T1 stays open for the mobile lab baseline.
- For T3, the existing isolated candidate still has its own locked dependencies. `job-6` is provisioning exact baseline `79104745e20b0858db950ab677e4090448fa5de6` from a separate Git archive, comparing its manifest and lockfile against the candidate, then installing offline without linking to the live worktree. No independent tests have passed yet.
- `job-6` exited 0. The verifier (`mwx130wk-5-m82i`) confirmed that its rules require it to create both scratch copies itself, so neither parent-provisioned snapshot substitutes for that step. It ran zero tests. The next continuation (`mwx15izy-6-s01d`) permits the verifier to install dependencies offline in its own fresh archives using the same proven frozen-lockfile command; no links to the live worktree and no review replay.
- `mwx15izy-6-s01d` stopped before setup: its no-installs rule also applies offline. It ran zero tests. Parent suite, local HTTP observations and acknowledged native review remain valid but do not substitute for independent runtime evidence. No further verification attempt is in flight.

### L16 — Verification deferred by owner

> abandona esa verifiacion y crea un .md con loq ue falta por verificar en otro momento

Stopped the independent T3 verification track without marking T3 complete. `docs/search-visibility-verification-handoff.md` records the evidence already observed and the remaining T1, T3 and T6 checks. No review was reopened.

### L17 — Worktree recovery

The previous temporary worktree disappeared. The commits survived on `feat/seo-geo-discoverability`; the detached recovery checkout is at exact source commit `b300840`. Restored this log from the Engram mirror and reconstructed the verification handoff. No checks were rerun and T3 remains deferred. The separate browser work is not part of this recovery.

### L18 — T1 local HTTP and mobile lab baseline verified

- Rebuilt the Worker at `fc8f583` (source unchanged from `b300840`). The offline frozen install, MDX generation, TypeScript, 57 tests across eight files, and production build passed (`job-3`, exit 0). The build logged the existing Vinext dynamic-import warning.
- On that build, `node scripts/check-search-surface.mjs http://127.0.0.1:4191 --require-llms` passed: 35 sitemap pages, robots, initial HTML, redirect, 404, and llms.txt. `job-4` exited 0 and stopped the preview.
- Mobile lab on 2026-12-01 at 11:11 UTC: Brave with Chromium engine `158.0.8127.92`, 390 × 844 CSS px, DPR 2, no throttling, one fresh profile and one navigation per route, observed through 3 s after load. Outbound requests were blocked; attempted destinations included Google Fonts and `ghandy.dev`.

| Route | HTTP | LCP (ms) | CLS | TTFB (ms) | Load (ms) | Viewport / scroll width (CSS px) |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `/` | 200 | 1592 | 0 | 1015 | 1337 | 390 / 390 |
| `/projects/webvinext-site` | 200 | 1476 | 0 | 949 | 1275 | 390 / 390 |

Neither route showed horizontal overflow. This is one local sample per route; INP and field metrics were not collected. T3 independent verification remained deferred at the time of this check; no review was reopened. T6 remained external.

### L19 — Resume T3 and assess T6 access

> continua y implementa todo

The owner selected “Retomar T3 y avanzar con T6”: resume independent verification and check external readiness; no release or account writes are authorized by that selection. T3 diagnostic `mx4n0elz-1-phzp` was asked to identify a permitted path without dependency installs or native review replay. The runner reported unconfirmed process cleanup and quarantined capacity; the diagnostic returned no usable result. No independent runtime pass is claimed, and the diagnostic was not relaunched.

T6 read-only checks confirmed access to the active Cloudflare zone and Bot Management configuration. The public baseline (`job-5`, exit 0) found 35 unique canonical sitemap URLs, 34 `lastmod` tags, `/llms.txt` returning 404, and no JSON-LD on the live About and pilot article. Google and Bing property access, verified edge traffic, and index coverage remain unconfirmed. See `docs/search-visibility-verification-handoff.md` for the observations and execution order. No settings changed and nothing was published or submitted.
