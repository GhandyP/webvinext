# webvinext

`webvinext` is the portfolio site for Ghandy (Martín Prieto). The site's self-description is: "Solucionador de Problemas Complejos | DevSecOps · AI · Infraestructura | Constructor de Sistemas". The repo includes a validated MDX content layer, route metadata, sitemap/robots support, and a Workers-aligned local preview/deploy workflow.

## Prerequisites

- Node.js 22.12+ and pnpm 10.32.1 (the version pinned in `package.json`)
- Dependencies installed with `pnpm install --frozen-lockfile`. The lockfile pairs Vinext 1.4.6 with Vite 8 and matching React, React DOM, and React Server DOM versions.
- Cloudflare authentication before the first real deploy:

```bash
wrangler login
wrangler whoami
```

## Available Scripts

```bash
npm run dev
npm run check
npm run build
npm run preview
npm run deploy
```

- `npm run dev` starts local development (runs `content:generate` then `vp dev`)
- `npm run check` runs typecheck and tests (each runs `content:generate` first)
- `npm run build` produces the production output used by preview and deploy (runs `content:generate` then `vp build`)
- `npm run preview` runs the built app through the local Workers-aligned preview flow (runs `content:generate` then `vp preview`)
- `npm run deploy` publishes the Worker with Wrangler

## Local Development

Install dependencies once:

```bash
pnpm install
```

Start the app locally:

```bash
npm run dev
```

Use local development for route, content, and UI work. The runtime contract is defined by `vite.config.ts`, `wrangler.jsonc`, and `worker/index.ts`, so keep workflow changes aligned with those files.

## Validation

Run the repo checks before preview or deploy:

```bash
npm run check
npm run build
```

`npm run check` must stay green before release work. `npm run build` is the source of truth for the preview and deploy artifacts.

## Preview Workflow

Start the production preview:

```bash
npm run preview
```

After preview starts, verify the publishable surface:

- `/`
- `/about`
- `/blog`
- `/blog/[slug]`
- `/projects`
- `/projects/[slug]`
- `/sitemap.xml`
- `/robots.txt`

Preview is the local verification step for the built Worker output. In the current repo, the preview flow is powered by `vp preview`, and the production deploy step consumes the built Worker output that Wrangler sees through the generated deploy config.

## Deploy Workflow

Before a real deploy:

1. Confirm `SITE_URL` in `lib/site-config.ts` matches the custom domain in `wrangler.jsonc`.
2. Run `npm run check`.
3. Run `npm run build`.
4. Validate the Worker package in dry-run mode.
5. Run the real deploy.

Dry-run validation:

```bash
./node_modules/.bin/wrangler deploy --dry-run
```

Real deploy:

```bash
npm run deploy
```

The documented deploy flow has been verified against the current runtime output. `wrangler deploy --dry-run` uses the generated deploy configuration from the build output and shows the Worker bindings without publishing.

## Production URL Configuration

The canonical production URL is **https://ghandy.dev**. `SITE_URL` in `lib/site-config.ts` is a build-time setting, not a Wrangler binding. Canonicals, `og:url`, sitemap entries, and robots output use this origin. `wrangler.jsonc` attaches the Worker to `ghandy.dev` as a Custom Domain; deploying provisions its DNS record and certificate.

### Redirect www to the canonical domain

The `www.ghandy.dev` redirect is managed separately in Cloudflare, not in the Worker:

- Add a proxied `A` record for `www.ghandy.dev` pointing to the originless placeholder `192.0.2.0`.
- Add a Single Redirect with expression `http.host eq "www.ghandy.dev"`.
- Use dynamic target `concat("https://ghandy.dev", http.request.uri.path)`, status **301**, and preserve the query string.

This redirects both HTTP and HTTPS requests while preserving paths and query parameters. Do not replace unrelated DNS records or redirect rules. See [Cloudflare Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/#redirect-between-www-and-root-domain).

After deployment, verify `https://ghandy.dev/`, `/robots.txt`, and `/sitemap.xml`, then confirm that `https://www.ghandy.dev/blog?source=www` redirects to `https://ghandy.dev/blog?source=www`.

## Cloudflare Runtime Expectations

- `wrangler.jsonc` is the checked-in source config for the Worker runtime
- `worker/index.ts` is the Worker entry used for Vinext routing and image optimization
- Current bindings exposed during deploy validation:
  - `IMAGES`
  - `ASSETS`

If those bindings or the Worker entry change, update this README in the same task so preview and deploy docs do not drift.

## Project-Scoped OpenCode Skills

Repo-local skill guidance lives in `.agents/README.md`. Those skills are workflow helpers for contributors and agents, not site runtime dependencies.

- Local skill docs live under `.agents/skills/`
- Locked skill versions live in `skills-lock.json`
- External skills remain optional; the site must build and deploy without them

See `.agents/README.md` for the current skill inventory, precedence rules, skill installation instructions, and project-local conventions.

## Release Notes
- Keep commands in this README aligned with `package.json`
- Keep Worker/runtime details aligned with `wrangler.jsonc`, `vite.config.ts`, and `worker/index.ts`
- Keep skill documentation in `.agents/README.md` up to date
- When changing scripts, runtime, or skills, update the corresponding documentation
- Before committing, check for stale naming in active docs