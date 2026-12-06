import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

import ProjectsPage, { metadata as projectsMetadata } from "../app/projects/page";
import { ProjectCard } from "../components/project-card";
import { loadProjects } from "../lib/content";

function renderProjectsPage() {
  return renderToStaticMarkup(createElement(ProjectsPage));
}

describe("Projects index Nocturnal Editorial handoff (T3)", () => {
  it("keeps public metadata and shared ProjectCard intact", () => {
    const projects = loadProjects();
    expect(projectsMetadata.title).toContain("Projects");
    expect(projectsMetadata.alternates.canonical).toBe("https://ghandy.dev/projects");

    const cardMarkup = renderToStaticMarkup(createElement(ProjectCard, { project: projects[0]! }));
    expect(cardMarkup).toContain("project-card");
    expect(cardMarkup).toContain(`/projects/${projects[0]!.slug}`);
  });

  it("renders the editorial hero, featured start-here rail linked to WebVinext, and explanatory flow", () => {
    const markup = renderProjectsPage();

    expect(markup.match(/<main\b/g)).toHaveLength(1);
    expect(markup).toMatch(/<h1\b[^>]*>Projects<\/h1>/);
    expect(markup).toContain("Portfolio · Selected and published work");
    expect(markup).toMatch(/href="\/projects"[^>]*aria-current="page"/);

    const featuredIdx = markup.indexOf('id="featured"');
    const indexIdx = markup.indexOf('id="project-index"');
    expect(featuredIdx).toBeGreaterThan(-1);
    expect(indexIdx).toBeGreaterThan(featuredIdx);

    const featuredSlice = markup.slice(featuredIdx, indexIdx);
    expect(featuredSlice).toContain("Start here");
    expect(featuredSlice).toContain("WebVinext Platform");
    expect(featuredSlice).toContain('href="/projects/webvinext-site"');
    expect(featuredSlice).toContain('href="#project-index"');
    expect(featuredSlice).toContain("How content reaches the page");
    expect(featuredSlice).toContain("<li>MDX</li>");
    expect(featuredSlice).toContain("<li>Modules</li>");
    expect(featuredSlice).toContain("<li>App</li>");
    expect(featuredSlice).toContain("<li>Worker</li>");
  });

  it("lists every published project URL in comparable index rows and distinguishes duplicate PyMC entries by evidence", () => {
    const projects = loadProjects();
    const markup = renderProjectsPage();
    const indexIdx = markup.indexOf('id="project-index"');
    expect(indexIdx).toBeGreaterThan(-1);
    const indexSlice = markup.slice(indexIdx);

    for (const project of projects) {
      expect(indexSlice).toContain(`href="/projects/${project.slug}"`);
    }

    // Both Financial Risk PyMC URLs preserved and distinguished by real catalog evidence
    expect(indexSlice).toContain('href="/projects/finanzas-riesgo-pymc"');
    expect(indexSlice).toContain('href="/projects/general-financial-risk-pymc"');
    expect(indexSlice).toContain(
      "Bayesian Value at Risk (VaR) estimation returning posterior loss distributions instead of single point values",
    );
    expect(indexSlice).toContain("Value at Risk with Bayesian inference");

    // Identical-highlight duplicate pair still distinguished by record slug cue
    expect(indexSlice).toContain('href="/projects/general-campaign-effectiveness-pymc"');
    expect(indexSlice).toContain('href="/projects/marketing-efectividad-campanas-pymc"');
    expect(indexSlice).toContain("general-campaign-effectiveness-pymc");
    expect(indexSlice).toContain("marketing-efectividad-campanas-pymc");

    // Duplicate-title links and external Source/Live demo links expose distinct accessible names
    expect(indexSlice).toContain('aria-label="Financial Risk with PyMC (finanzas-riesgo-pymc)"');
    expect(indexSlice).toContain('aria-label="Financial Risk with PyMC (general-financial-risk-pymc)"');
    expect(indexSlice).toContain('aria-label="Campaign Effectiveness with PyMC (general-campaign-effectiveness-pymc)"');
    expect(indexSlice).toContain('aria-label="Campaign Effectiveness with PyMC (marketing-efectividad-campanas-pymc)"');
    expect(indexSlice).toContain('aria-label="Source code for WebVinext Platform"');
  });

  it("styles the Projects editorial system with design/system.md tokens and responsive touch targets", async () => {
    const styles = await readFile(resolve(import.meta.dirname, "..", "app/globals.css"), "utf8");

    expect(styles).toContain(".projects-featured");
    expect(styles).toContain(".projects-entry");
    expect(styles).toContain(".projects-cta");
    expect(styles).toContain("min-height: 44px;");
    expect(styles).toContain("var(--bg-secondary)");
    expect(styles).toContain("var(--accent-cyan)");
  });
});
