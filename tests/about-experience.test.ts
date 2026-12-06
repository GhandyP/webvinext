import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

import AboutPage, { generateMetadata } from "../app/about/page";
import { loadAbout, loadBlogPosts, loadProjects } from "../lib/content";

describe("About Nocturnal Editorial profile (T2)", () => {
  it("preserves metadata canonical and existing about entry copy", () => {
    const about = loadAbout();
    expect(about).not.toBeNull();

    const meta = generateMetadata();
    expect(meta.title).toContain(about!.title);
    expect(meta.description).toBe(about!.description);
    expect(meta.alternates.canonical).toBe("https://ghandy.dev/about");
  });

  it("leads with everyday-language contribution and published evidence before the deeper MDX profile", () => {
    const markup = renderToStaticMarkup(createElement(AboutPage));
    const projects = loadProjects();
    const posts = loadBlogPosts();

    expect(markup.match(/<main\b/g)).toHaveLength(1);
    expect(markup).toContain('aria-current="page"');
    expect(markup).toMatch(/<h1\b[^>]*>About Me<\/h1>/);

    const contributionIdx = markup.indexOf('aria-labelledby="about-contribution-title"');
    const evidenceIdx = markup.indexOf('aria-labelledby="about-evidence-title"');
    const profileIdx = markup.indexOf('id="about-profile"');

    expect(contributionIdx).toBeGreaterThan(-1);
    expect(evidenceIdx).toBeGreaterThan(contributionIdx);
    expect(profileIdx).toBeGreaterThan(evidenceIdx);

    // Links claims to real published evidence with accurate attribution and no duplicate titles
    const evidenceSlice = markup.slice(evidenceIdx, profileIdx);
    expect(evidenceSlice).toContain('href="/projects/webvinext-site"');
    expect(evidenceSlice).toContain("Personal project");
    expect(evidenceSlice).toContain('href="/projects"');
    expect(evidenceSlice).toContain(`${projects.length}`);
    expect(evidenceSlice).toContain('href="/blog"');
    expect(evidenceSlice).toContain(`${posts.length}`);

    const evidenceTitles = Array.from(
      evidenceSlice.matchAll(/class="about-evidence__name"><a[^>]*>([^<]+)<\/a>/g),
      (match) => (match[1] ?? "").trim().toLowerCase(),
    ).filter(Boolean);
    expect(evidenceTitles.length).toBeGreaterThanOrEqual(3);
    expect(new Set(evidenceTitles).size).toBe(evidenceTitles.length);

    // Preserves deeper MDX profile sections (working method & technical detail)
    const profileSlice = markup.slice(profileIdx);
    expect(profileSlice).toContain("From Curiosity to Engineering");
    expect(profileSlice).toContain("How I Work With You");
    expect(profileSlice).toContain("Architecture &amp; DevSecOps");
  });

  it("connects the editorial profile landmark to its public Person identifier", () => {
    const markup = renderToStaticMarkup(createElement(AboutPage));

    expect(markup).toContain('href="#about-profile"');
    expect(markup).toContain(
      '<section id="person" class="about-profile" aria-labelledby="about-profile-heading">',
    );
    expect(markup).toMatch(/<section id="person"[^>]*><script type="application\/ld\+json">[^<]*"@type":"ProfilePage"/);
  });

  it("discloses the existing contact channel destination explicitly without inventing new channels", () => {
    const markup = renderToStaticMarkup(createElement(AboutPage));

    expect(markup).toContain('href="https://x.com/Ghandyofmetal"');
    expect(markup).toMatch(/Message on X \(@Ghandyofmetal\)|Talk on X \(@Ghandyofmetal\)/);
    expect(markup).not.toContain("<form");
  });

  it("styles the editorial profile with design/system.md tokens and scoped MDX de-carding", async () => {
    const styles = await readFile(resolve(import.meta.dirname, "..", "app/globals.css"), "utf8");

    expect(styles).toContain(".about-hero");
    expect(styles).toContain(".about-evidence-band");
    expect(styles).toContain(".about-mdx");
    expect(styles).toContain(".about-cta");
    expect(styles).toContain("max-width: 65ch;");
  });

  it("uses vinext/shims/link for internal routes and guards the #about-profile jump link", async () => {
    const source = await readFile(resolve(import.meta.dirname, "..", "app/about/page.tsx"), "utf8");

    expect(source).toContain('from "vinext/shims/link"');
    expect(source).not.toMatch(/<a\b[^>]*href="\/(?:projects|blog)/);
    expect(source).not.toMatch(/<a\b[^>]*href=\{`\/(?:projects|blog)\//);
    expect(source).toMatch(/\{about && Content \?[\s\S]*href="#about-profile"/);
  });
});
