import type { ReactNode } from "react";
import Link from "vinext/shims/link";

import { HomeKeywordVisual } from "./home-keyword-visual";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

interface PageShellProps {
  title?: string;
  description?: string;
  eyebrow?: string;
  currentPath?: string | null;
  children: ReactNode;
}

export function PageShell({
  title,
  description,
  eyebrow,
  currentPath,
  children,
}: PageShellProps) {
  const headerProps = currentPath === undefined ? {} : { currentPath };
  const isHome = currentPath === "/";

  return (
    <div className={`page-shell${isHome ? " page-shell--home" : ""}`}>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader {...headerProps} />

      <main id="main-content" className="page-shell__main" tabIndex={-1}>
        {title || description || eyebrow ? (
          <section
            className={`page-hero${isHome ? " page-hero--home" : ""}`}
            aria-labelledby={isHome && title ? "home-hero-title" : undefined}
          >
            <div className="page-hero__grid">
              <div className="page-hero__copy">
                {eyebrow ? (
                  <p className={`page-hero__eyebrow ${isHome ? "page-hero__eyebrow--home" : "page-hero__eyebrow--inner"}`}>
                    {isHome ? <span className="page-hero__dot" aria-hidden="true" /> : null}
                    {eyebrow}
                  </p>
                ) : null}

                {title ? (
                  <h1
                    id={isHome ? "home-hero-title" : undefined}
                    className={`page-title${isHome ? " page-title--home" : " page-title--inner"}`}
                  >
                    {isHome ? (
                      <>
                        Hi, I'm <span className="page-title__accent">Ghandy</span>
                      </>
                    ) : (
                      title
                    )}
                  </h1>
                ) : null}

                {description ? <p className="page-description">{description}</p> : null}
                {isHome ? (
                  <p className="home-introduction">
                    My work brings together engineering, data, and operational thinking—from understanding the question to building a practical response.
                  </p>
                ) : null}

                {isHome ? (
                  <div className="page-hero__actions">
                    <a className="button" href="#working-example">See a working example</a>
                    <a className="button-secondary" href="https://x.com/Ghandyofmetal">
                      Let’s talk on X
                    </a>
                    <Link className="section-link" href="/about">How I work</Link>
                  </div>
                ) : null}
              </div>

              {isHome ? (
                <svg
                  aria-hidden="true"
                  className="home-hero__motif"
                  viewBox="0 0 420 318"
                  fill="none"
                >
                  <path
                    d="M44 70 L154 70 L274 239 L372 239 M44 204 L154 204 L274 104 L372 104"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    className="home-hero__motif-violet"
                    d="M44 137 L136 137 L256 171 L372 171 M154 70V204 M274 104V239"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M44 70V204 M372 104V239"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <circle cx="44" cy="70" r="5" fill="currentColor" />
                  <circle cx="44" cy="204" r="5" fill="currentColor" />
                  <circle className="home-hero__motif-violet" cx="154" cy="204" r="7" fill="currentColor" />
                  <circle className="home-hero__motif-rose" cx="274" cy="104" r="6" fill="currentColor" />
                  <circle cx="372" cy="239" r="8" fill="currentColor" />
                  <circle className="home-hero__motif-violet" cx="372" cy="171" r="4" fill="currentColor" />
                </svg>
              ) : null}
            </div>
          </section>
        ) : null}

        {isHome ? (
          <section className="home-perspectives" aria-labelledby="perspectives-title">
            <h2 id="perspectives-title" className="page-hero__meta-title">More than one perspective</h2>
            <p className="page-hero__meta-copy">
              What matters becomes clearer when the pieces are connected.
            </p>
            <dl className="home-perspectives__list">
              <HomeKeywordVisual
                label="People"
                description="What someone needs, understands, and experiences."
              />
              <HomeKeywordVisual
                label="Organization"
                description="How goals, resources, and everyday work fit together."
              />
              <HomeKeywordVisual
                label="Technology"
                description="Where software, data, and connected systems can help."
              />
              <HomeKeywordVisual
                label="Practice"
                description="What can be built, maintained, and improved."
              />
            </dl>
            <p className="home-perspectives__note">
              Different lenses, not boxes for you to fit into.
            </p>
          </section>
        ) : null}

        <div className="page-shell__content">{children}</div>
      </main>

      <SiteFooter />
    </div>
  );
}
