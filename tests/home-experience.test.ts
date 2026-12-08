import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

import HomePage from "../app/page";
import ProjectDetailPage from "../app/projects/[slug]/page";
import { PageShell } from "../components/page-shell";
import { WebVinextFlowFigure } from "../components/webvinext-flow-figure";
import { loadProjects } from "../lib/content";

function renderHome() {
  return renderToStaticMarkup(createElement(HomePage));
}

function renderProject(slug: string) {
  return renderToStaticMarkup(createElement(ProjectDetailPage, { params: { slug } }));
}

describe("people-first Home experience", () => {
  it("makes the first-contact bridge between people, business and technology explicit", () => {
    const markup = renderHome();

    expect(markup).toContain("I connect people, business, and technology to make complex problems clearer.");
    expect(markup).toContain("My work brings together engineering, data, and operational thinking");
    expect(markup).toContain('class="page-shell page-shell--home"');
    expect(markup.indexOf("I connect people")).toBeLessThan(markup.indexOf('id="perspectives-title"'));
  });

  it("presents readable perspectives without a duplicated miniature diagram", () => {
    const markup = renderHome();

    expect(markup).toContain('class="home-perspectives"');
    expect(markup).not.toContain('src="/images/home-perspectives.svg"');
    expect(markup).toContain("Different lenses, not boxes for you to fit into.");
    expect(markup).toContain("How goals, resources, and everyday work fit together.");
  });

  it("introduces the person and explains connected perspectives without a technical gate", () => {
    const markup = renderHome();

    expect(markup).toMatch(/<h1\b[^>]*>[^]*Ghandy[^]*?<\/h1>/);
    expect(markup).toContain("I connect people, business, and technology");
    expect(markup).toContain('aria-labelledby="perspectives-title"');
    for (const label of ["People", "Organization", "Technology", "Practice"]) {
      expect(markup).toMatch(
        new RegExp(`<dt><button\\b[^>]*aria-label="Open ${label} visual preview"[^>]*>${label}</button></dt>`),
      );
    }
    expect(markup).not.toContain("<form");
  });

  it("anchors the introduction in a real personal artifact before the wider work catalogue", () => {
    const markup = renderHome();
    const perspectives = markup.indexOf('id="perspectives-title"');
    const example = markup.indexOf('id="working-example"');
    const catalogue = markup.indexOf("Explore the work");

    expect(perspectives).toBeGreaterThanOrEqual(0);
    expect(example).toBeGreaterThan(perspectives);
    expect(catalogue).toBeGreaterThan(example);
    expect(markup).toContain('href="/projects/webvinext-site"');
    expect(markup).toContain("This is my own evolving site, not a reported client result.");
    expect(markup).toContain("How can work and ideas be easier to explore?");
  });

  it("renders the Home flow as an ordered semantic schematic with unchanged labels and caption", () => {
    const markup = renderHome();
    const start = markup.indexOf('<figure class="webvinext-flow webvinext-flow--home">');
    const end = markup.indexOf("</figure>", start) + "</figure>".length;
    const figure = markup.slice(start, end);
    const steps = Array.from(
      figure.matchAll(/<li class="webvinext-flow__step">([\s\S]*?)<\/li>/g),
      ([, step]) => step ?? "",
    );
    const labels = steps.map((step) =>
      step.match(/<span class="webvinext-flow__label">([^<]+)<\/span>/)?.[1] ?? "",
    );

    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);
    expect(figure).toContain('<ol class="webvinext-flow__steps"><li class="webvinext-flow__step">');
    expect(steps).toHaveLength(4);
    expect(labels).toEqual(["MDX", "Modules", "App", "Worker"]);
    expect(figure.match(/<span class="webvinext-flow__connector" aria-hidden="true"><\/span>/g)).toHaveLength(3);
    expect(figure).not.toContain("<img");
    expect(figure).toContain("<figcaption>An explanatory view of my own site&#x27;s content path—not a client result.</figcaption>");
  });

  it("keeps the Home flow stacked at narrow widths and rows it only when its own container has room", async () => {
    const styles = await readFile(resolve(import.meta.dirname, "..", "app/globals.css"), "utf8");
    const baseRule = styles.match(/\.page-shell--home \.webvinext-flow--home \.webvinext-flow__steps\s*\{([^}]*)\}/)?.[1] ?? "";
    const labelRule = styles.match(/\.page-shell--home \.webvinext-flow--home \.webvinext-flow__label\s*\{([^}]*)\}/)?.[1] ?? "";
    const rowRule = styles.match(/@container webvinext-flow \(min-width: 30rem\)\s*\{[\s\S]*?\.page-shell--home \.webvinext-flow--home \.webvinext-flow__steps\s*\{([^}]*)\}/)?.[1] ?? "";

    expect(baseRule).toContain("grid-template-columns: minmax(0, 1fr);");
    expect(labelRule).toContain("font-size: 1rem;");
    expect(rowRule).toContain("grid-template-columns: repeat(4, minmax(0, 1fr));");
  });

  it("makes each perspective keyword an accessible, closed visual disclosure", () => {
    const markup = renderHome();

    for (const label of ["People", "Organization", "Technology", "Practice"]) {
      expect(markup).toContain(`aria-label="Open ${label} visual preview"`);
      expect(markup).toContain(`>${label}</button>`);
    }

    expect(markup).toContain('aria-expanded="false"');
    expect(markup).toContain('role="group"');
    expect(markup).toContain('/images/home-keywords/people.svg');
    expect(markup).toContain('hidden=""');
    expect(markup).toContain("What someone needs, understands, and experiences.");
  });

  it("keeps open keyword previews floating without expanding the perspective grid", async () => {
    const styles = await readFile(resolve(import.meta.dirname, "..", "app/globals.css"), "utf8");
    const openRule = styles.match(/\.page-shell--home \.home-keyword-visual\[data-open="true"\]\s*\{([^}]*)\}/)?.[1] ?? "";
    const panelRule = styles.match(/\.page-shell--home \.home-keyword-visual__panel\s*\{([^}]*)\}/)?.[1] ?? "";

    expect(openRule).not.toContain("grid-column");
    expect(panelRule).toContain("position: fixed;");
    expect(panelRule).toContain("max-width:");
    expect(panelRule).toContain("max-height:");
    expect(panelRule).toContain("overflow: auto;");
  });

  it("features the selected Financial Risk record once without removing its sibling route", () => {
    const markup = renderHome();
    const start = markup.indexOf('id="explore-work-title"');
    const end = markup.indexOf('id="ideas-title"');
    const featuredWork = markup.slice(start, end);
    const retainedDetail = renderProject("general-financial-risk-pymc");

    expect(featuredWork).toContain('<h3 class="project-card__title"><a href="/projects/finanzas-riesgo-pymc"');
    expect(featuredWork).not.toContain('<h2 class="project-card__title">');
    expect(featuredWork).not.toContain('href="/projects/general-financial-risk-pymc"');
    expect(markup).toContain(`There are ${loadProjects().length} published projects to explore.`);
    expect(retainedDetail).toContain("Financial Risk with PyMC");
  });

  it("keeps perspective explanations in semantic, labeled content", () => {
    const markup = renderHome();

    expect(markup).toContain('aria-labelledby="perspectives-title"');
    expect(markup).toContain('<dl class="home-perspectives__list">');
    expect(markup).toMatch(/<dt><button\b[^>]*aria-label="Open People visual preview"[^>]*>People<\/button><\/dt>/);
    expect(markup).toMatch(/<dt><button\b[^>]*aria-label="Open Practice visual preview"[^>]*>Practice<\/button><\/dt>/);
    expect(markup).toContain('role="group" aria-label="People visual preview"');
    expect(markup).toContain('aria-controls=');
  });

  it("preserves exact detail flow markup and keeps the figure exclusive to its project", () => {
    const expectedFigure = '<figure class="webvinext-flow webvinext-flow--detail"><img src="/images/webvinext-flow.svg" width="840" height="380" alt="MDX source becomes generated content modules, feeds the Vinext and React App Router, and runs on a Cloudflare Worker." loading="lazy" decoding="async"/><figcaption>An explanatory architecture view based on this repository, not a client screenshot.</figcaption></figure>';
    const detailFigure = renderToStaticMarkup(createElement(WebVinextFlowFigure, { variant: "detail" }));
    const webvinext = renderProject("webvinext-site");
    const otherProject = renderProject("finanzas-riesgo-pymc");

    expect(detailFigure).toBe(expectedFigure);
    expect(webvinext).toContain(expectedFigure);
    expect(otherProject).not.toContain("/images/webvinext-flow.svg");
    expect(otherProject).toContain("Project detail");
  });

  it("offers learning, deeper context, and a conversation through existing destinations", () => {
    const markup = renderHome();

    expect(markup).toMatch(/href="\/projects"[^>]*>Browse all projects<\/a>/);
    expect(markup).toMatch(/href="\/blog"[^>]*>Read all articles<\/a>/);
    expect(markup).toMatch(/href="\/about"[^>]*>How I work<\/a>/);
    expect(markup).toContain("Ideas to think with");
    expect(markup).toContain("A conversation can start with a question, not a technical brief.");
    expect(markup).toContain('href="https://x.com/Ghandyofmetal"');
  });

  it("provides a skip link to the single main landmark before site navigation", () => {
    const markup = renderHome();
    const skip = markup.indexOf('href="#main-content"');
    const header = markup.indexOf("<header");

    expect(skip).toBeGreaterThanOrEqual(0);
    expect(skip).toBeLessThan(header);
    expect(markup).toContain("Skip to content");
    expect(markup.match(/<main\b/g)).toHaveLength(1);
    expect(markup).toMatch(/<main\b[^>]*id="main-content"/);
    expect(markup).toMatch(/<main\b[^>]*tabindex="-1"/);
    expect(markup).toContain('href="#working-example"');
  });

  it("preserves inner-page titles, descriptions, content, and navigation outside main", () => {
    const markup = renderToStaticMarkup(
      createElement(PageShell, {
        currentPath: "/about",
        title: "About",
        description: "Existing page description",
        children: createElement("p", null, "Existing page content"),
      }),
    );
    const mainStart = markup.indexOf("<main");
    const mainEnd = markup.indexOf("</main>");

    expect(markup).toMatch(/<h1\b[^>]*>About<\/h1>/);
    expect(markup).toContain("Existing page description");
    expect(markup.slice(mainStart, mainEnd)).toContain("Existing page content");
    expect(markup.indexOf("</header>")).toBeLessThan(mainStart);
    expect(markup.indexOf("<footer")).toBeGreaterThan(mainEnd);
    expect(markup).toMatch(/href="\/about"[^>]*aria-current="page"/);
    expect(markup).not.toContain('id="perspectives-title"');
    expect(markup).not.toContain('id="working-example"');
  });

  it("maps the Nocturnal Editorial Home artboard structure without altering inner pages", () => {
    const markup = renderHome();
    const heroStart = markup.indexOf('class="page-hero page-hero--home"');
    const perspectivesStart = markup.indexOf('class="home-perspectives"');
    const heroSection = markup.slice(heroStart, perspectivesStart);
    const innerMarkup = renderToStaticMarkup(
      createElement(PageShell, {
        currentPath: "/about",
        title: "About",
        children: createElement("p", null, "About body"),
      }),
    );

    expect(heroStart).toBeGreaterThanOrEqual(0);
    expect(perspectivesStart).toBeGreaterThan(heroStart);
    expect(heroSection).toContain('class="home-hero__motif"');
    expect(heroSection).toContain('aria-hidden="true"');
    expect(heroSection).toContain("</section>");
    expect(innerMarkup).not.toContain('class="home-hero__motif"');
    expect(markup).toContain("How content reaches the page");
    expect(markup).toContain("Existing contact channel: X");
  });

  it("uses design/system.md tokens for Nocturnal Editorial Home surfaces and editorial rows", async () => {
    const styles = await readFile(resolve(import.meta.dirname, "..", "app/globals.css"), "utf8");

    expect(styles).toMatch(/\.page-shell--home \.site-header__brand-mark::after\s*\{[^}]*content:\s*"\.";/);
    expect(styles).toMatch(/\.page-shell--home \.page-hero--home\s*\{[^}]*var\(--bg-surface-strong\)/);
    expect(styles).toMatch(/\.page-shell--home \.home-evidence\s*\{[^}]*background:\s*var\(--bg-secondary\);/);
    expect(styles).toMatch(/\.page-shell--home \.home-conversation\s*\{[^}]*background:\s*var\(--bg-secondary\);/);
    expect(styles).toMatch(/\.page-shell--home \.home-conversation__action\s*\{[^}]*flex:\s*0 1 auto;/);
    expect(styles).toMatch(/\.page-shell--home \.home-conversation__action\s*\{[^}]*min-width:\s*0;/);
    expect(styles).toMatch(/\.page-shell--home :is\(\.project-card,\s*\.blog-card\)\s*\{[^}]*grid-template-columns:/);
  });
});
