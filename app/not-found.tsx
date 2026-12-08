import Link from "vinext/shims/link";

import { PageShell } from "../components/page-shell";

export default function NotFoundPage() {
  return (
    <PageShell currentPath={null}>
      <section className="recovery-page" aria-labelledby="recovery-title">
        <p className="recovery-note">404 · Page not found</p>
        <h1 id="recovery-title" className="recovery-page__title">
          Route not found
        </h1>
        <p className="recovery-page__lede">
          The path or content entry you asked for is missing, unpublished, or no longer available.
        </p>
        <p className="recovery-page__detail">
          Unknown routes and missing slugs resolve through the same shell so you can return to a
          published section right away.
        </p>

        <div className="recovery-actions">
          <Link className="recovery-cta" href="/">
            Return home
          </Link>
          <Link className="recovery-secondary-link" href="/projects">
            Browse projects
          </Link>
          <Link className="recovery-secondary-link" href="/blog">
            Browse blog
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
