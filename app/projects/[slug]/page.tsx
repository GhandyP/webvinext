import Link from "vinext/shims/link";
import { notFound } from "vinext/shims/navigation";

import { PageShell } from "../../../components/page-shell";
import { WebVinextFlowFigure } from "../../../components/webvinext-flow-figure";
import { getProjectBySlug, loadProjects, mdxComponents } from "../../../lib/content";
import { buildMetadata } from "../../../lib/seo";

interface ProjectPageProps {
  params: {
    slug: string;
  };
}

export function generateStaticParams() {
  return loadProjects().map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: ProjectPageProps) {
  const project = getProjectBySlug(params.slug);

  if (!project) {
    const seoData = buildMetadata({
      title: "Projects",
      description: "A validated list of projects built and shipped from the site content layer.",
      path: "/projects",
    });

    return {
      title: seoData.title,
      description: seoData.description,
      alternates: {
        canonical: seoData.canonical,
      },
      openGraph: seoData.openGraph,
      twitter: seoData.twitter,
    };
  }

  const seoData = buildMetadata({
    title: project.title,
    description: project.description,
    path: `/projects/${project.slug}`,
    tags: project.stack,
    modifiedTime: project.date,
  });

  return {
    title: seoData.title,
    description: seoData.description,
    alternates: {
      canonical: seoData.canonical,
    },
    keywords: project.stack,
    openGraph: seoData.openGraph,
    twitter: seoData.twitter,
  };
}

export default function ProjectDetailPage({ params }: ProjectPageProps) {
  const project = getProjectBySlug(params.slug);

  if (!project) {
    notFound();
  }

  const entry = project;
  const Content = entry.Content;
  const isWebVinext = entry.slug === "webvinext-site";
  const publishedLabel = new Date(entry.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <PageShell currentPath={`/projects/${entry.slug}`}>
      <article className="case-study">
        <section className="case-hero" aria-labelledby="case-title">
          <div className={isWebVinext ? "case-hero__rail" : "case-hero__single"}>
            <div className="case-stack">
              <p className="case-note">Projects / Project detail · {entry.status}</p>
              <h1 id="case-title" className="case-hero__title">
                {entry.title}
              </h1>
              <p className="case-hero__lede">{entry.description}</p>
              <div className="case-actions">
                <a className="case-cta" href="#case-story">
                  Read the case study
                </a>
                <Link className="case-secondary-link" href="/projects">
                  Back to all projects
                </Link>
              </div>
            </div>

            {isWebVinext ? (
              <div className="case-hero__artifact">
                <WebVinextFlowFigure variant="detail" />
              </div>
            ) : null}
          </div>
        </section>

        <div className="case-rail">
          <div id="case-story" className="case-story">
            <section className="case-section rich-copy" aria-labelledby="case-overview-title">
              <p className="case-note">01 / Context &amp; Story</p>
              <h2 id="case-overview-title" className="case-section__title">
                Overview
              </h2>
              <Content components={mdxComponents} />
            </section>

            {entry.architecture ? (
              <section className="case-section rich-copy" aria-labelledby="case-architecture-title">
                <p className="case-note">02 / System</p>
                <h2 id="case-architecture-title" className="case-section__title">
                  Architecture
                </h2>
                <p>{entry.architecture}</p>
              </section>
            ) : null}

            {entry.challenges && entry.challenges.length > 0 ? (
              <section className="case-section rich-copy" aria-labelledby="case-challenges-title">
                <p className="case-note">03 / Constraints</p>
                <h2 id="case-challenges-title" className="case-section__title">
                  Challenges
                </h2>
                <ul>
                  {entry.challenges.map((challenge) => (
                    <li key={challenge}>{challenge}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {entry.outcome ? (
              <section className="case-section rich-copy" aria-labelledby="case-outcome-title">
                <p className="case-note">04 / Result</p>
                <h2 id="case-outcome-title" className="case-section__title">
                  Outcome
                </h2>
                <p>{entry.outcome}</p>
              </section>
            ) : null}

            {entry.highlights && entry.highlights.length > 0 ? (
              <section className="case-section rich-copy" aria-labelledby="case-highlights-title">
                <p className="case-note">05 / Evidence</p>
                <h2 id="case-highlights-title" className="case-section__title">
                  Highlights
                </h2>
                <ul className="case-highlights">
                  {entry.highlights.map((highlight, index) => (
                    <li
                      className={`highlight-item highlight-item--${(index % 3) + 1}`}
                      key={highlight}
                    >
                      {highlight}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            <nav className="case-return" aria-label="Case study navigation">
              <Link href="/projects">Back to all projects</Link>
              <Link href="/">Return home</Link>
            </nav>
          </div>

          <aside className="case-facts" aria-label="Project facts">
            <p className="case-note">Project facts</p>
            <dl className="case-facts__list">
              {isWebVinext ? (
                <div>
                  <dt>Type</dt>
                  <dd>Personal project</dd>
                </div>
              ) : null}
              <div>
                <dt>Status</dt>
                <dd>{entry.status}</dd>
              </div>
              {entry.category ? (
                <div>
                  <dt>Category</dt>
                  <dd>{entry.category}</dd>
                </div>
              ) : null}
              <div>
                <dt>Published</dt>
                <dd>
                  <time dateTime={entry.date}>{publishedLabel}</time>
                </dd>
              </div>
              {entry.featured ? (
                <div>
                  <dt>Selection</dt>
                  <dd>Featured project</dd>
                </div>
              ) : null}
              <div>
                <dt>Stack</dt>
                <dd>{entry.stack.join(", ")}</dd>
              </div>
            </dl>

            {(entry.repositoryUrl || entry.demoUrl) ? (
              <div className="case-facts__links">
                {entry.repositoryUrl ? (
                  <a href={entry.repositoryUrl} target="_blank" rel="noreferrer">
                    Source repository
                  </a>
                ) : null}
                {entry.demoUrl ? (
                  <a href={entry.demoUrl} target="_blank" rel="noreferrer">
                    Live demo
                  </a>
                ) : null}
              </div>
            ) : (
              <p className="case-facts__note muted">
                No public repository or demo link is published for this project yet.
              </p>
            )}

            {isWebVinext ? (
              <p className="case-facts__note">Not a reported client result.</p>
            ) : null}
          </aside>
        </div>
      </article>
    </PageShell>
  );
}
