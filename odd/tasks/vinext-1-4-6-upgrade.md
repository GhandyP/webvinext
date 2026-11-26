# Upgrade WebVinext to Vinext 1.4.6

Status: implementation authorized locally; publication is out of scope. UI follow-on: [site-wide UX/UI ODD](site-wide-ux-ui.md).
Keep the existing site and public route/content contracts. Treat the runtime migration and the visual redesign as separate reviewable candidates.

## Specs

- S1 — “la ultima version es 1.4.6”
- S2 — “actualiza todo los odd”
- S3 — “vamos a actualizar la pagina tambien”

### Acceptance and scope

- **A1 · Planning:** identify active ODD assumptions about the framework and correct those that apply. Preserve historical release, verification and decision records; a plan is not evidence that the upgrade is running.
- **A2 · Installation:** local and frozen installs resolve `vinext@1.4.6` with a compatible Vite 8 runtime, one aligned React/React DOM/React Server DOM set and a compatible RSC plugin. Use the smallest toolchain change supported by the tagged docs and local compatibility. Do not broadly refresh dependencies or run migration scaffolding over owned configuration. Capture a failing installed-version check before updating and its passing result afterward.
- **A3 · Application parity:** verify the existing content generation, types, suite and production build. Compare public Home, About, Blog and Projects, a published article and project, unknown slugs and paths, sitemap/robots, and a representative static asset on local production-target output. For the existing shared interactions, exercise browser navigation/hydration and keyboard if browser tooling is available. Verify the Worker output includes the required assets/bindings; no remote upload. Record any failure or blocked check, not just build output.
- **A4 · Handoff:** preserve user-authored working-tree changes. Verify the migration independently before applying shared visual changes. Keep the accepted Home sequence, current English and existing URLs; continue through the [visual ODD](site-wide-ux-ui.md) and its prototype/review gate. Publishing a remote preview or production remains a separate decision.

Sources: [npm manifest](https://registry.npmjs.org/vinext/1.4.6), [official release](https://github.com/cloudflare/vinext/releases/tag/vinext%401.4.6), [tagged compatibility](https://github.com/cloudflare/vinext/blob/vinext%401.4.6/README.md#api-coverage).

## Tasks

- [x] T1 — Reconcile active ODDs, capture the installed version and the 0.0.31 local baseline (S1–S2; A1–A2; route: inline documentation and baseline; commit: pending; evidence: local types, 56 tests, production build, and 12 Worker HTTP checks).
- [ ] T2 — Align direct dependencies, the lockfile and only configuration required for 1.4.6; verify application and Worker parity (S1, S3; A2–A3; route: inline migration, independent verification; commit: pending; Risk: item 5, dependency/build/runtime change).
- [ ] T3 — Hand verified migration evidence to the existing UX/UI ODD without coupling it to a release (S2–S3; A4; route: cross-ODD handoff; commit: pending).

## Log

- L1 — la ultima version es 1.4.6 asi que actualiza todo los odd y vamos a actualizar la pagina tambien
- L2 — The npm `latest` dist-tag and tagged GitHub release identify `vinext@1.4.6`. The current manifest pins `0.0.31`. Required peers include Vite 8, React 19.3.1 or compatible, and `@vitejs/plugin-rsc ^0.5.37` for this App Router app. Diagnose existing Vite+ compatibility before deciding the smallest toolchain change.
- L3 — Existing source edits and ODD history remain out of scope for replacement. Local verification, not publication, is authorized. The visual work follows the verified runtime candidate.
- L4 — Baseline: Vinext 0.0.31 types, 56 tests, build and 12 public Worker checks passed. The required installed-version check failed as expected against 0.0.31. The first smoke fixture used a filename rather than the published article slug; its 404 was expected for that URL, and the corrected published URL passed without an app change. The current Vite+ alias exposes Vite 8.0.0; Vinext 1.4.6 retains the existing Worker export names. Strict candidate lock resolution changed five direct dependencies only; React, React DOM and React Server DOM resolve together to 19.3.1.
- L5 — Candidate: strict frozen install and installed-version GREEN with Vinext 1.4.6, Vite 8.0.0, React 19.3.1 and RSC plugin 0.5.39. Types, 56 tests and production build passed. The Worker build points to its generated index and retains ASSETS and IMAGES bindings; all 12 corrected HTTP probes match the baseline (status, content type and public structure). The build's static classifier marks Home, About, Blog and Projects as unknown; the HTTP probe covers all four, both detail templates and not-found. Independent verification and native review are pending.
- L6 — Local Chromium on the production-target Worker confirmed skip-link focus, Home perspective hydration/focus/Escape, and Projects → detail → browser back. Captured Home at 1440 and 390 CSS px; external fonts were blocked by the local-only probe. This is migration smoke coverage, not a full visual/accessibility audit.
- L7 — Independent verifier timed out before it started; it produced no verdict or test output. T2 stays open, and native review waits for that proof. The migration generated `.next/types`, `.vinext/cache` and `next-env.d.ts`; focused root-only ignore rules keep those artifacts out of Git (`git check-ignore`: RED before, GREEN after). The runtime changes remain local and uncommitted.
- L8 — The subsequent independent run also returned no verdict: process cleanup was unconfirmed and the runtime quarantined verifier capacity. No further verifier was launched. The combined local Home/runtime tree passed types, 58 tests and production build. Vite preview returned 500 for two SVGs; both returned 200 with `image/svg+xml` on the generated Worker served locally through Wrangler. These combined-tree results do not replace independent migration verification.
- L9 — Fresh isolated local verification used base `f4fbc48` plus only `package.json`, `pnpm-lock.yaml` and `.gitignore` changes. Offline install failed due to an uncached RSC tarball; frozen strict-peer install succeeded with registry access. The first version probe read the Vite+ package version (`0.1.12`); the corrected probe verified Vite's runtime export (`8.0.0`), Vinext `1.4.6`, aligned React `19.3.1` and RSC plugin `0.5.39`. TypeScript, 42 tests in five files, production build and generated Worker entrypoint/bindings passed. The local Worker passed all 12 HTTP status, content-type and body-shape checks, including both detail templates, unknown routes, sitemap, robots and SVG. This is new local evidence, not an independent verdict. T2 and T3 remain open; no deployment.
- L10 — The additional browser smoke on the isolated candidate timed out after 55 seconds (exit 124) before reporting a keyboard or navigation result. Wrangler started and answered the readiness request with HTTP 200; the browser's failure stage was not established. No automatic retry. L9 remains valid; the isolated browser smoke, independent verification, and native review remain unconfirmed.
