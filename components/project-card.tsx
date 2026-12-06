import Link from "vinext/shims/link";

import type { Project } from "../lib/content";

interface ProjectCardProps {
  project: Project;
  href?: string;
  headingLevel?: "h2" | "h3";
}

const INTERNAL_ORIGIN = "https://example.invalid";

function isInternalSitePath(href: string): boolean {
  if (!href.startsWith("/") || href.startsWith("//") || /[\u0000-\u001f\u007f\\]/.test(href)) {
    return false;
  }

  try {
    return new URL(href, INTERNAL_ORIGIN).origin === INTERNAL_ORIGIN;
  } catch {
    return false;
  }
}

export function ProjectCard({
  project,
  href = `/projects/${project.slug}`,
  headingLevel: Heading = "h2",
}: ProjectCardProps) {
  const statusClass = `project-card__status project-card__status--${project.status.toLowerCase()}`;
  const useInternalLink = isInternalSitePath(href);

  return (
    <article className="card-panel project-card">
      <div className="project-card__top">
        <div className="project-card__badges">
          <span className={statusClass}>{project.status}</span>

          {project.category ? <span className="tag project-card__category">{project.category}</span> : null}

          {project.featured ? <span className="project-card__featured">featured</span> : null}
        </div>
      </div>

      <Heading className="project-card__title">
        {useInternalLink ? (
          <Link href={href} prefetch={false}>{project.title}</Link>
        ) : (
          <a href={href}>{project.title}</a>
        )}
      </Heading>

      <p className="project-card__description">{project.description}</p>

      {project.highlights && project.highlights.length > 0 ? (
        <ul className="project-card__highlights">
          {project.highlights.slice(0, 3).map((h, index) => (
            <li className={`highlight-item highlight-item--${index + 1}`} key={h}>{h}</li>
          ))}
        </ul>
      ) : null}

      <ul className="project-card__tags">
        {project.stack.map((item) => (
          <li className="tag tag--stack" key={item}>
            {item}
          </li>
        ))}
      </ul>

      {(project.repositoryUrl || project.demoUrl) ? (
        <div className="project-card__footer">
          {project.repositoryUrl ? (
            <a className="project-card__link" href={project.repositoryUrl} aria-label={`Source code for ${project.title}`}>
              Source
            </a>
          ) : null}
          {project.demoUrl ? (
            <a className="project-card__link" href={project.demoUrl} aria-label={`Live demo for ${project.title}`}>
              Live demo
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
