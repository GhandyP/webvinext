import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";

import BlogPostPage, {
  generateMetadata as generatePostMetadata,
  generateStaticParams,
} from "../app/blog/[slug]/page";
import BlogIndexPage, { metadata as blogIndexMetadata } from "../app/blog/page";
import NotFoundPage from "../app/not-found";
import { loadBlogPosts } from "../lib/content";

describe("Blog, Article and Not-Found Nocturnal Editorial surfaces (T4)", () => {
  it("renders Blog index as distinct ruled editorial rows preserving all published posts and metadata", () => {
    const posts = loadBlogPosts();
    expect(posts.length).toBeGreaterThan(0);
    expect(blogIndexMetadata.alternates.canonical).toBe("https://ghandy.dev/blog");

    const markup = renderToStaticMarkup(createElement(BlogIndexPage));
    expect(markup.match(/<main\b/g)).toHaveLength(1);
    expect(markup).toMatch(/<h1\b[^>]*>Blog<\/h1>/);
    expect(markup).toContain('class="blog-list"');
    expect(markup).toContain('class="blog-entry"');
    expect(markup).not.toContain("section-grid--cards");

    for (const post of posts) {
      const linkMatches = markup.match(new RegExp(`href="/blog/${post.slug}"`, "g")) ?? [];
      expect(linkMatches).toHaveLength(1);
      expect(markup).toContain(post.title);
      expect(markup).toContain(`dateTime="${post.date}"`);
    }
    expect(markup).toContain('class="blog-entry__link"');
  });

  it("renders Article detail with parent collection context, reading surface, return navigation, and preserved metadata", () => {
    const posts = loadBlogPosts();
    const params = generateStaticParams();
    expect(params).toHaveLength(posts.length);

    const sample = posts[0];
    expect(sample).toBeDefined();
    if (!sample) return;
    const meta = generatePostMetadata({ params: { slug: sample.slug } });
    expect(meta.title).toContain(sample.title);
    expect(meta.alternates?.canonical).toBe(`https://ghandy.dev/blog/${sample.slug}`);
    expect(generatePostMetadata({ params: { slug: "missing-post-slug" } })).toEqual({});

    const markup = renderToStaticMarkup(
      createElement(BlogPostPage, { params: { slug: sample.slug } }),
    );

    expect(markup.match(/<main\b/g)).toHaveLength(1);
    expect(markup).toContain("Blog / Article");
    expect(markup).toMatch(new RegExp(`<h1\\b[^>]*>${sample.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</h1>`));
    expect(markup).toContain(`dateTime="${sample.date}"`);
    expect(markup).toContain('class="article-body rich-copy"');
    expect(markup).toContain('class="article-return"');
    expect(markup).toContain('href="/blog"');
    expect(markup).toContain("Back to blog");
    expect(markup).toContain('href="/projects"');
    expect(markup).toContain('href="/"');
  });

  it("renders pilot attribution alongside the editorial metadata and article landmarks", () => {
    const markup = renderToStaticMarkup(
      createElement(BlogPostPage, { params: { slug: "lessons-from-astro-cloudflare-portfolio" } }),
    );

    expect(markup).toContain('<header class="article-hero" aria-labelledby="article-title">');
    expect(markup).toMatch(/<div class="article-meta"><span>By <a\b[^>]*class="article-secondary-link"[^>]*>Ghandy<\/a>/);
    expect(markup).toContain('"@type":"BlogPosting"');
    expect(markup).toContain('<nav class="article-return" aria-label="Article navigation">');
  });

  it("marks Blog as the only active section without marking it as the current page on article detail", () => {
    const [post] = loadBlogPosts();
    if (!post) throw new Error("Expected a published post to render");
    const markup = renderToStaticMarkup(createElement(BlogPostPage, { params: { slug: post.slug } }));
    const sectionLinks = markup.match(/<a\b[^>]*\sdata-section-active="true"[^>]*>/g) ?? [];

    expect(markup).not.toContain('aria-current="page"');
    expect(sectionLinks).toEqual([
      expect.stringContaining('href="/blog"'),
    ]);
    expect(sectionLinks[0]).toContain("site-header__link--active");
  });

  it("renders Not-Found as a recognizable recovery screen with one obvious primary return action and no active nav item", () => {
    const markup = renderToStaticMarkup(createElement(NotFoundPage));

    expect(markup.match(/<main\b/g)).toHaveLength(1);
    expect(markup).toContain("404");
    expect(markup).toContain("Route not found");
    expect(markup).not.toContain('aria-current="page"');
    expect(markup).not.toContain("site-header__link--active");
    expect(markup).toContain('class="recovery-cta"');
    expect(markup).toContain('href="/"');
    expect(markup).toContain("Return home");
    expect(markup).toContain('href="/projects"');
    expect(markup).toContain('href="/blog"');
  });

  it("styles Blog, Article and Recovery using design/system.md tokens and comfortable reading measure", async () => {
    const styles = await readFile(resolve(import.meta.dirname, "..", "app/globals.css"), "utf8");

    expect(styles).toContain(".blog-entry");
    expect(styles).toContain(".article-body");
    expect(styles).toContain(".article-return");
    expect(styles).toContain(".recovery-page");
    expect(styles).toContain(".recovery-cta");
    expect(styles).toContain("max-width: 65ch;");
    expect(styles).not.toContain("animation: ambientDrift");
    expect(styles).toContain(".section-link::after");
  });

  it("uses vinext/shims/link for internal routes on blog detail and recovery pages", async () => {
    const [articleSrc, notFoundSrc] = await Promise.all([
      readFile(resolve(import.meta.dirname, "..", "app/blog/[slug]/page.tsx"), "utf8"),
      readFile(resolve(import.meta.dirname, "..", "app/not-found.tsx"), "utf8"),
    ]);

    expect(articleSrc).toContain('from "vinext/shims/link"');
    expect(articleSrc).not.toMatch(/<a\b[^>]*href="\/(?:blog|projects)?"/);
    expect(notFoundSrc).toContain('from "vinext/shims/link"');
    expect(notFoundSrc).not.toMatch(/<a\b[^>]*href="\/(?:blog|projects)?"/);
  });
});
