import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

import ProjectDetailPage, {
  generateMetadata,
  generateStaticParams,
} from "../app/projects/[slug]/page";
import { loadProjects } from "../lib/content";

function renderCaseStudy(slug: string) {
  return renderToStaticMarkup(createElement(ProjectDetailPage, { params: { slug } }));
}

describe("Case study Nocturnal Editorial handoff (T4)", () => {
  it("preserves static params, metadata, and notFound handling for unknown slugs", () => {
    const projects = loadProjects();
    const params = generateStaticParams();
    expect(params).toHaveLength(projects.length);
    expect(params.some((entry) => entry.slug === "webvinext-site")).toBe(true);

    const webMeta = generateMetadata({ params: { slug: "webvinext-site" } });
    expect(webMeta.title).toContain("WebVinext Platform");
    expect(webMeta.alternates.canonical).toBe("https://ghandy.dev/projects/webvinext-site");

    const fallbackMeta = generateMetadata({ params: { slug: "does-not-exist" } });
    expect(fallbackMeta.alternates.canonical).toBe("https://ghandy.dev/projects");
  });

  it("places story and real evidence before supporting facts in document order and preserves return links", () => {
    const markup = renderCaseStudy("webvinext-site");

    expect(markup.match(/<main\b/g)).toHaveLength(1);
    expect(markup).toMatch(/<h1\b[^>]*>WebVinext Platform<\/h1>/);
    expect(markup).toContain("Project detail");
    expect(markup).toContain('src="/images/webvinext-flow.svg"');
    expect(markup).toContain('loading="lazy"');
    expect(markup).toContain("explanatory");

    const storyIdx = markup.indexOf('id="case-story"');
    const factsIdx = markup.indexOf('aria-label="Project facts"');
    expect(storyIdx).toBeGreaterThan(-1);
    expect(factsIdx).toBeGreaterThan(storyIdx);

    const storySlice = markup.slice(storyIdx, factsIdx);
    expect(storySlice).toContain("Problem");
    expect(storySlice).toContain("Approach");
    expect(storySlice).toContain("Outcome");
    expect(storySlice).toContain("Architecture");
    expect(storySlice).toContain("Challenges");
    expect(storySlice).toContain("Highlights");

    const factsSlice = markup.slice(factsIdx);
    expect(factsSlice).toContain("Project facts");
    expect(factsSlice).toContain("active");
    expect(factsSlice).toContain("vinext");
    expect(factsSlice).toContain("https://github.com/GhandyP/webvinext");
    expect(factsSlice).toContain("Not a reported client result.");

    expect(markup).toContain('href="/projects"');
    expect(markup).toContain("Back to all projects");
    expect(markup).toContain('href="/"');
    expect(markup).toContain("Return home");
  });

  it("renders non-WebVinext case studies without the WebVinext figure, shows linked repos, and retains repository fallback", () => {
    const linkedMarkup = renderCaseStudy("finanzas-riesgo-pymc");

    expect(linkedMarkup).toContain("Project detail");
    expect(linkedMarkup).toMatch(/<h1\b[^>]*>Financial Risk with PyMC<\/h1>/);
    expect(linkedMarkup).not.toContain("/images/webvinext-flow.svg");
    expect(linkedMarkup).toContain('id="case-story"');
    expect(linkedMarkup).toContain('aria-label="Project facts"');
    expect(linkedMarkup.indexOf('aria-label="Project facts"')).toBeGreaterThan(
      linkedMarkup.indexOf('id="case-story"'),
    );
    expect(linkedMarkup).toContain("https://github.com/GhandyP/bayesian-financial-risk-analyzer");
    expect(linkedMarkup).toContain('href="/projects"');

    const unlinkedMarkup = renderCaseStudy("microservicios-go");
    expect(unlinkedMarkup).not.toContain("/images/webvinext-flow.svg");
    expect(unlinkedMarkup).toContain("No public repository or demo link is published for this project yet.");
  });

  it("styles the Case Study editorial layout using design/system.md tokens and a ~65ch reading measure", async () => {
    const styles = await readFile(resolve(import.meta.dirname, "..", "app/globals.css"), "utf8");

    expect(styles).toContain(".case-hero");
    expect(styles).toContain(".case-rail");
    expect(styles).toContain(".case-story");
    expect(styles).toContain(".case-facts");
    expect(styles).toContain("max-width: 65ch;");
    expect(styles).toContain("var(--bg-secondary)");
  });

  it("marks Projects as the only active section without marking it as the current page on project detail", () => {
    const markup = renderCaseStudy("webvinext-site");
    const sectionLinks = markup.match(/<a\b[^>]*\sdata-section-active="true"[^>]*>/g) ?? [];

    expect(markup).not.toContain('aria-current="page"');
    expect(sectionLinks).toEqual([
      expect.stringContaining('href="/projects"'),
    ]);
    expect(sectionLinks[0]).toContain("site-header__link--active");
  });

  it("uses vinext/shims/link for internal navigation", async () => {
    const source = await readFile(
      resolve(import.meta.dirname, "..", "app/projects/[slug]/page.tsx"),
      "utf8",
    );
    expect(source).toContain('from "vinext/shims/link"');
    expect(source).not.toMatch(/<a\b[^>]*href="\/(?:projects)?"/);
  });
});
