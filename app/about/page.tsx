import Link from "vinext/shims/link";

import { PageShell } from "../../components/page-shell";
import { SeoJsonLd } from "../../components/seo-json-ld";
import { loadAbout, loadBlogPosts, loadProjects, mdxComponents } from "../../lib/content";
import { PERSON_FRAGMENT, profilePageJsonLd } from "../../lib/search-structured-data";
import { buildMetadata } from "../../lib/seo";

const X_PROFILE_URL = "https://x.com/Ghandyofmetal";

const fallbackSeo = buildMetadata({
  title: "About",
  description: "About this site and the person behind it.",
  path: "/about",
});

export function generateMetadata() {
  const about = loadAbout();

  const seoData = about
    ? buildMetadata({
        title: about.title,
        description: about.description,
        path: "/about",
      })
    : fallbackSeo;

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

export default function AboutPage() {
  const about = loadAbout();
  const Content = about?.Content;
  const projects = loadProjects();
  const posts = loadBlogPosts();

  const webvinextProject = projects.find((project) => project.slug === "webvinext-site") ?? null;
  const seenTitles = new Set<string>(
    webvinextProject ? [webvinextProject.title.trim().toLowerCase()] : [],
  );
  const supportingProjects: typeof projects = [];
  for (const project of projects) {
    if (project.slug === "webvinext-site") continue;
    const key = project.title.trim().toLowerCase();
    if (seenTitles.has(key)) continue;
    seenTitles.add(key);
    supportingProjects.push(project);
    if (supportingProjects.length >= 2) break;
  }
  const evidenceProjects = [
    ...(webvinextProject ? [webvinextProject] : []),
    ...supportingProjects,
  ];
  const latestPost = posts[0] ?? null;

  return (
    <PageShell currentPath="/about">
      <div className="about-page">
        <section className="about-hero" aria-labelledby="about-title">
          <p className="about-note">About · Systems, Infrastructure &amp; Practical AI</p>
          <h1 id="about-title" className="about-hero__title">
            {about?.title ?? "About"}
          </h1>
          <p className="about-hero__lede">
            {about?.description ??
              "This route is wired to the shared content layer, but no about entry is currently published."}
          </p>
          <div className="about-actions">
            <a
              className="about-cta"
              href={X_PROFILE_URL}
              target="_blank"
              rel="noreferrer"
            >
              Message on X (@Ghandyofmetal)
            </a>
            <Link className="about-secondary-link" href="/projects">
              Inspect published work
            </Link>
          </div>
        </section>

        <div className="about-evidence-band">
          <section
            className="about-contribution"
            aria-labelledby="about-contribution-title"
          >
            <p className="about-note">01 / Contribution</p>
            <h2 id="about-contribution-title" className="about-section__title">
              Turning complex technical systems into dependable foundations
            </h2>
            <p className="about-measure">
              I work across backend architecture, infrastructure, security, and practical AI so
              teams get software they can actually operate, inspect, and evolve—rather than
              fragile demos or disconnected pieces.
            </p>
            <p className="about-measure">
              Below you can inspect real published projects and writing first, then read the
              fuller working method, technical scope, and boundaries.
            </p>
            {about && Content ? (
              <div className="about-inline-links">
                <a className="about-secondary-link" href="#about-profile">
                  Read full method &amp; background
                </a>
              </div>
            ) : null}
          </section>

          <aside
            className="about-evidence"
            aria-labelledby="about-evidence-title"
          >
            <p className="about-note">Published evidence</p>
            <h2 id="about-evidence-title" className="about-evidence__title">
              Work you can inspect right now
            </h2>

            <ul className="about-evidence__list">
              {evidenceProjects.map((project) => (
                <li className="about-evidence__item" key={project.slug}>
                  <p className="about-evidence__meta">
                    {project.slug === "webvinext-site"
                      ? `Personal project · ${project.status}`
                      : `Catalog entry · ${project.status}`}
                  </p>
                  <h3 className="about-evidence__name">
                    <Link href={`/projects/${project.slug}`} prefetch={false}>{project.title}</Link>
                  </h3>
                  <p className="about-evidence__desc">{project.description}</p>
                </li>
              ))}

              {latestPost ? (
                <li className="about-evidence__item">
                  <p className="about-evidence__meta">Recent writing</p>
                  <h3 className="about-evidence__name">
                    <Link href={`/blog/${latestPost.slug}`} prefetch={false}>{latestPost.title}</Link>
                  </h3>
                  <p className="about-evidence__desc">{latestPost.description}</p>
                </li>
              ) : null}
            </ul>

            <div className="about-evidence__footer">
              <Link href="/projects">Browse all {projects.length} projects</Link>
              <Link href="/blog">Read all {posts.length} articles</Link>
            </div>
          </aside>
        </div>

        {about && Content ? (
          <section
            id={PERSON_FRAGMENT}
            className="about-profile"
            aria-labelledby="about-profile-heading"
          >
            <SeoJsonLd data={profilePageJsonLd} />
            <div id="about-profile" className="about-profile__header">
              <p className="about-note">02 / Method &amp; Technical Depth</p>
              <h2 id="about-profile-heading" className="about-section__title">
                Background, disciplines, and how I work
              </h2>
            </div>

            <div className="about-mdx">
              <Content components={mdxComponents} />
            </div>
            <p className="about-measure">
              See how I built this portfolio in the{" "}
              <Link className="about-secondary-link" href="/projects/webvinext-site">
                WebVinext case study
              </Link>.
            </p>
          </section>
        ) : (
          <section className="surface-raised empty-state muted">
            `content/about.mdx` is missing, so there is no published about entry to render yet.
          </section>
        )}

        <section className="about-contact" aria-labelledby="about-contact-title">
          <div className="about-contact__copy">
            <p className="about-note">03 / Next Step</p>
            <h2 id="about-contact-title" className="about-section__title">
              Start a conversation
            </h2>
            <p className="about-measure">
              If you have an architecture question, an infrastructure bottleneck, or a practical
              AI problem to think through, reach out directly on X.
            </p>
          </div>
          <div className="about-actions">
            <a
              className="about-cta"
              href={X_PROFILE_URL}
              target="_blank"
              rel="noreferrer"
            >
              Talk on X (@Ghandyofmetal)
            </a>
            <Link className="about-secondary-link" href="/projects">
              Browse projects
            </Link>
            <Link className="about-secondary-link" href="/blog">
              Read the blog
            </Link>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
