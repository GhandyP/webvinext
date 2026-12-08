import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

import BlogIndexPage from "../app/blog/page";
import HomePage from "../app/page";
import ProjectsPage from "../app/projects/page";
import { PageShell } from "../components/page-shell";
import { ProjectCard } from "../components/project-card";
import { SiteHeader } from "../components/site-header";
import { loadProjects } from "../lib/content";

const root = resolve(import.meta.dirname, "..");
const contactLink = /<a\b[^>]*\shref="https:\/\/x\.com\/Ghandyofmetal"[^>]*>Let’s talk on X<\/a>/g;

describe("T1 & T7 shared Nocturnal Editorial shell and Vinext Link navigation", () => {
  it("applies the flat ruled header/footer, brand dot, and 44px touch targets site-wide", async () => {
    const styles = await readFile(resolve(root, "app/globals.css"), "utf8");
    const brandRule = styles.match(/(?:^|\n)\.site-header__brand\s*\{([^}]*)\}/)?.[1] ?? "";
    const navLinkRule = styles.match(/(?:^|\n)\.site-header__link\s*\{([^}]*)\}/)?.[1] ?? "";

    expect(styles).toMatch(/\.site-header\s*\{[^}]*border-bottom:\s*1px solid var\(--border-soft\);/);
    expect(brandRule).toContain("min-block-size: 44px;");
    expect(navLinkRule).toContain("min-height: 44px;");
    expect(styles).toMatch(/\.site-footer__link\s*\{[^}]*min-height:\s*44px;/);
    expect(styles).toMatch(/\.site-header__brand-mark::after[\s\S]*?content:\s*"\.";/);
  });

  it("links to the disclosed X contact in the Home hero", () => {
    const markup = renderToStaticMarkup(createElement(HomePage));
    const hero = markup.match(/<section\b[^>]*\saria-labelledby="home-hero-title"[^>]*>[\s\S]*?<\/section>/)?.[0];

    expect(hero?.match(contactLink) ?? []).toHaveLength(1);
  });

  it("links to the disclosed X contact in the Home conversation section", () => {
    const markup = renderToStaticMarkup(createElement(HomePage));
    const conversation = markup.match(/<section\b[^>]*\sid="conversation"[^>]*>[\s\S]*?<\/section>/)?.[0];

    expect(conversation?.match(contactLink) ?? []).toHaveLength(1);
    expect(conversation).toContain("Existing contact channel: X");
  });

  it("uses vinext/shims/link for internal navigation while keeping native fragment and external anchors", async () => {
    const [headerSrc, shellSrc, projectsSrc, blogSrc, homeSrc] = await Promise.all([
      readFile(resolve(root, "components/site-header.tsx"), "utf8"),
      readFile(resolve(root, "components/page-shell.tsx"), "utf8"),
      readFile(resolve(root, "app/projects/page.tsx"), "utf8"),
      readFile(resolve(root, "app/blog/page.tsx"), "utf8"),
      readFile(resolve(root, "app/page.tsx"), "utf8"),
    ]);

    expect(headerSrc).toContain('from "vinext/shims/link"');
    expect(shellSrc).toContain('from "vinext/shims/link"');
    expect(projectsSrc).toContain('from "vinext/shims/link"');
    expect(blogSrc).toContain('from "vinext/shims/link"');
    expect(homeSrc).toContain('import Link from "vinext/shims/link"');
    expect(homeSrc.match(/<Link\b[^>]*href=\{`\/projects\/\$\{exampleProject\.slug\}`\}[^>]*prefetch=\{false\}/g)).toHaveLength(2);
    expect(homeSrc.match(/<Link\b[^>]*href="\/projects"/g)).toHaveLength(2);
    expect(homeSrc).toMatch(/<Link\b[^>]*href="\/blog"/);
    expect(homeSrc).not.toMatch(/<a\b[^>]*href=(?:"\/|\{`\/)/);
    expect(homeSrc).toMatch(/<a\b[^>]*href=\{exampleProject\.repositoryUrl\}/);

    // Dense index lists disable prefetch to protect initial load
    expect(projectsSrc).toContain("prefetch={false}");
    expect(blogSrc).toContain("prefetch={false}");

    // Native anchors preserved for fragment jumps and external links
    expect(shellSrc).toMatch(/<a\s+className="button"\s+href="#working-example"/);
    expect(projectsSrc).toMatch(/<a\s+className="projects-secondary-link"\s+href="#project-index"/);
  });

  it("gives repeated project actions distinct accessible names without changing visible text", () => {
    const project = {
      ...loadProjects()[0]!,
      title: "Sample project",
      repositoryUrl: "https://example.com/source",
      demoUrl: "https://example.com/demo",
    };
    const markup = renderToStaticMarkup(createElement(ProjectCard, { project }));

    expect(markup).toMatch(/<a\b[^>]*href="https:\/\/example\.com\/source"[^>]*aria-label="Source code for Sample project"[^>]*>Source<\/a>/);
    expect(markup).toMatch(/<a\b[^>]*href="https:\/\/example\.com\/demo"[^>]*aria-label="Live demo for Sample project"[^>]*>Live demo<\/a>/);
  });

  it.each([
    ["/projects/webvinext-site", "/projects"],
    ["/blog/example", "/blog"],
    ["/projects-archive/example", null],
  ])("highlights only the parent section for a nested path (%s)", (currentPath, parentHref) => {
    const markup = renderToStaticMarkup(createElement(SiteHeader, { currentPath }));
    const activeLinks = [...markup.matchAll(/<a\b[^>]*site-header__link--active[^>]*>/g)].map(([link]) => link);

    expect(markup).not.toContain("aria-current=");
    if (parentHref) {
      expect(activeLinks).toHaveLength(1);
      expect(activeLinks[0]).toContain(`href="${parentHref}"`);
      expect(activeLinks[0]).toContain('data-section-active="true"');
    } else {
      expect(activeLinks).toHaveLength(0);
      expect(markup).not.toContain("data-section-active=");
    }
  });

  it("preserves aria-current semantics and renders valid hrefs through vinext/shims/link", () => {
    const projectsHeader = renderToStaticMarkup(createElement(SiteHeader, { currentPath: "/projects" }));
    const notFoundHeader = renderToStaticMarkup(createElement(SiteHeader, { currentPath: null }));

    expect(projectsHeader).toMatch(/href="\/projects"[^>]*aria-current="page"[^>]*class="site-header__link site-header__link--active"/);
    expect(projectsHeader).not.toContain("data-section-active=");
    expect(notFoundHeader).not.toMatch(/aria-current=|data-section-active=|site-header__link--active/);

    const sampleProject = loadProjects()[0];
    expect(sampleProject).toBeDefined();
    const internalCard = renderToStaticMarkup(createElement(ProjectCard, { project: sampleProject! }));
    const externalCard = renderToStaticMarkup(
      createElement(ProjectCard, { project: sampleProject!, href: "https://example.com/demo" }),
    );
    expect(internalCard).toContain(`<h2 class="project-card__title"><a href="/projects/${sampleProject!.slug}"`);
    expect(externalCard).toContain('<h2 class="project-card__title"><a href="https://example.com/demo"');

    const projectsHtml = renderToStaticMarkup(createElement(ProjectsPage));
    const blogHtml = renderToStaticMarkup(createElement(BlogIndexPage));
    expect(projectsHtml).toContain('href="/projects/webvinext-site"');
    expect(projectsHtml).toContain('href="#project-index"');
    expect(blogHtml).toContain('href="/blog/');

    const innerShell = renderToStaticMarkup(
      createElement(PageShell, {
        currentPath: "/about",
        title: "About",
        children: createElement("p", null, "About body"),
      }),
    );
    expect(innerShell).not.toContain("page-shell--home");
    expect(innerShell).toMatch(/href="\/about"[^>]*aria-current="page"/);
  });
});
