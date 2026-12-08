import Link from "vinext/shims/link";

import { PageShell } from "../../components/page-shell";
import { loadProjects, type Project } from "../../lib/content";
import { buildMetadata } from "../../lib/seo";

const seoData = buildMetadata({
  title: "Projects",
  description: "Selected projects focused on product thinking, platform architecture, and high-leverage engineering work.",
  path: "/projects",
});

export const metadata = {
  title: seoData.title,
  description: seoData.description,
  alternates: {
    canonical: seoData.canonical,
  },
  openGraph: seoData.openGraph,
  twitter: seoData.twitter,
};

const publishingFlowSteps = ["MDX", "Modules", "App", "Worker"] as const;

function buildDuplicateTitleGroups(projects: Project[]): Map<string, Project[]> {
  const groups = new Map<string, Project[]>();
  for (const project of projects) {
    const key = project.title.trim().toLowerCase();
    const list = groups.get(key) ?? [];
    list.push(project);
    groups.set(key, list);
  }
  return groups;
}

function getDistinctiveHighlight(project: Project, siblings: Project[]): string | null {
  if (siblings.length < 2 || !project.highlights || project.highlights.length === 0) {
    return null;
  }

  for (const highlight of project.highlights) {
    const sharedByAll = siblings.every((sibling) =>
      sibling.highlights?.some((candidate) => candidate.trim().toLowerCase() === highlight.trim().toLowerCase()),
    );
    if (!sharedByAll) {
      return highlight;
    }
  }

  return null;
}

export default function ProjectsPage() {
  const projects = loadProjects();
  const featuredProject =
    projects.find((project) => project.slug === "webvinext-site") ??
    projects.find((project) => project.featured) ??
    projects[0] ??
    null;
  const titleGroups = buildDuplicateTitleGroups(projects);

  return (
    <PageShell currentPath="/projects">
      <div className="projects-page">
        <section className="projects-hero" aria-labelledby="projects-title">
          <p className="projects-note">Portfolio · Selected and published work</p>
          <h1 id="projects-title" className="projects-hero__title">
            Projects
          </h1>
          <p className="projects-hero__lede">
            Different questions, visible artifacts, and room to look closer.
          </p>
        </section>

        {featuredProject ? (
          <section
            id="featured"
            className="projects-featured"
            aria-labelledby="featured-project-title"
          >
            <div className="projects-featured__rail">
              <div className="projects-stack">
                <p className="projects-note">
                  {featuredProject.slug === "webvinext-site"
                    ? "Start here · Active personal project"
                    : `Start here · ${featuredProject.status}`}
                </p>
                <h2 id="featured-project-title" className="projects-featured__title">
                  <Link href={`/projects/${featuredProject.slug}`} prefetch={false}>
                    {featuredProject.title}
                  </Link>
                </h2>
                <p className="projects-measure">{featuredProject.description}</p>
                <div className="projects-actions">
                  <Link className="projects-cta" href={`/projects/${featuredProject.slug}`} prefetch={false}>
                    Inspect case study
                  </Link>
                  <a className="projects-secondary-link" href="#project-index">
                    Explore the project index
                  </a>
                </div>
              </div>

              {featuredProject.slug === "webvinext-site" ? (
                <figure className="projects-flow">
                  <p className="projects-note">How content reaches the page</p>
                  <ol aria-label="Publishing flow">
                    {publishingFlowSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                  <figcaption>
                    An explanatory view of my own site’s content path—not a client result.
                  </figcaption>
                </figure>
              ) : null}
            </div>
          </section>
        ) : null}

        {projects.length > 0 ? (
          <section
            id="project-index"
            className="projects-index"
            aria-labelledby="all-projects-title"
          >
            <div className="projects-index__spread">
              <h2 id="all-projects-title" className="projects-index__title">
                Project index
              </h2>
              <p className="projects-note">{projects.length} published entries</p>
            </div>

            <ul className="projects-list">
              {projects.map((project) => {
                const siblings = titleGroups.get(project.title.trim().toLowerCase()) ?? [project];
                const isDuplicateTitle = siblings.length > 1;
                const distinctiveHighlight = getDistinctiveHighlight(project, siblings);

                return (
                  <li className="projects-entry" key={project.slug}>
                    <div className="projects-entry__heading">
                      <h3 className="projects-entry__title">
                        <Link
                          href={`/projects/${project.slug}`}
                          prefetch={false}
                          aria-label={isDuplicateTitle ? `${project.title} (${project.slug})` : undefined}
                        >
                          {project.title}
                        </Link>
                      </h3>
                      {isDuplicateTitle ? (
                        <p className="projects-entry__record">
                          Record: <code>{project.slug}</code>
                        </p>
                      ) : null}
                    </div>

                    <div className="projects-entry__body">
                      <p className="projects-entry__summary">{project.description}</p>
                      {distinctiveHighlight ? (
                        <p className="projects-entry__evidence">Focus: {distinctiveHighlight}</p>
                      ) : null}
                      <p className="projects-entry__stack">
                        {project.category ? `${project.category} · ` : ""}
                        {project.stack.join(" · ")}
                      </p>
                    </div>

                    <div className="projects-entry__meta">
                      <p className="projects-note projects-entry__status">{project.status}</p>
                      {(project.repositoryUrl || project.demoUrl) ? (
                        <div className="projects-entry__links">
                          {project.repositoryUrl ? (
                            <a
                              href={project.repositoryUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Source code for ${project.title}${isDuplicateTitle ? ` (${project.slug})` : ""}`}
                            >
                              Source
                            </a>
                          ) : null}
                          {project.demoUrl ? (
                            <a
                              href={project.demoUrl}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`Live demo for ${project.title}${isDuplicateTitle ? ` (${project.slug})` : ""}`}
                            >
                              Live demo
                            </a>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : (
          <div className="surface-raised empty-state muted">No projects published yet.</div>
        )}
      </div>
    </PageShell>
  );
}
