import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vite-plus/test";

import AboutPage, { generateMetadata as aboutMetadata } from "../app/about/page";
import BlogPostPage, { generateMetadata as blogMetadata } from "../app/blog/[slug]/page";
import * as content from "../lib/content";

const pilotSlug = "lessons-from-astro-cloudflare-portfolio";
const aboutUrl = "https://ghandy.dev/about";
const personId = `${aboutUrl}#person`;
const pilotUrl = `https://ghandy.dev/blog/${pilotSlug}`;
const jsonLdPattern = /<script type="application\/ld\+json">([^]*?)<\/script>/g;

function renderPost(slug: string) {
  return renderToStaticMarkup(createElement(BlogPostPage, { params: { slug } }));
}

function jsonLdText(html: string) {
  const scripts = [...html.matchAll(jsonLdPattern)];
  expect(scripts).toHaveLength(1);
  return scripts[0]![1]!;
}

it("renders one Ghandy profile, with an evidence link and only visible public profiles", () => {
  const html = renderToStaticMarkup(createElement(AboutPage));
  const profiles = [
    "https://github.com/GhandyP",
    "https://www.linkedin.com/in/martin-prieto-564253a9/",
    "https://x.com/Ghandyofmetal",
  ];

  expect(html).toContain('id="person"');
  expect(html).toMatch(/<p\b[^>]*>I&#x27;m Ghandy \(@Ghandyofmetal\)/);
  expect(html).toMatch(/<a\b[^>]*href="\/projects\/webvinext-site"[^>]*>WebVinext case study<\/a>/);
  for (const href of profiles) expect(html).toContain(`href="${href}"`);
  expect(JSON.parse(jsonLdText(html))).toEqual({
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: aboutUrl,
    mainEntity: {
      "@type": "Person",
      "@id": personId,
      name: "Ghandy",
      url: aboutUrl,
      sameAs: profiles,
    },
  });
});

it("links the pilot byline to About and publishes its visible headline and dates", () => {
  const formatDate = Date.prototype.toLocaleDateString;
  const formatter = vi.spyOn(Date.prototype, "toLocaleDateString").mockImplementation(function (
    this: Date,
    locales,
    options,
  ) {
    return formatDate.call(this, locales, { timeZone: "America/Lima", ...options });
  });
  let html: string;
  try {
    html = renderPost(pilotSlug);
  } finally {
    formatter.mockRestore();
  }
  const headline = "What the Astro Portfolio Taught Me";
  const published = "2026-03-12T00:00:00.000Z";
  const modified = "2026-03-22T00:00:00.000Z";

  expect(html).toMatch(/<article\b[^]*?By <a\b[^>]*href="\/about"[^>]*>Ghandy<\/a>/);
  expect(html).toMatch(new RegExp(`<h1[^>]*>${headline}</h1>`));
  expect(html).toContain(`Published <time dateTime="${published}">Mar 12, 2026</time>`);
  expect(html).toContain(`Updated <time dateTime="${modified}">Mar 22, 2026</time>`);
  expect(JSON.parse(jsonLdText(html))).toEqual({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    url: pilotUrl,
    headline,
    datePublished: published,
    dateModified: modified,
    author: { "@type": "Person", "@id": personId, name: "Ghandy", url: aboutUrl },
  });
});

it("escapes less-than signs in the pilot JSON-LD without altering the parsed headline", () => {
  const headline = "Astro </script><script>injected</script> < portfolio";
  const post = content.getBlogPostBySlug(pilotSlug)!;
  const mock = vi.spyOn(content, "getBlogPostBySlug").mockReturnValueOnce({ ...post, title: headline });
  try {
    const html = renderPost(pilotSlug);
    const source = jsonLdText(html);
    expect(source).not.toContain("<");
    expect(html).not.toContain("<script>injected</script>");
    expect(JSON.parse(source).headline).toBe(headline);
  } finally {
    mock.mockRestore();
  }
});

it("preserves About and all article metadata and leaves attribution off other rendered posts", () => {
  expect(aboutMetadata()).toMatchObject({
    title: "About Me — Ghandy",
    alternates: { canonical: aboutUrl },
    openGraph: { type: "website", url: aboutUrl },
    twitter: { card: "summary_large_image", title: "About Me — Ghandy" },
  });

  const posts = content.loadBlogPosts();
  expect(posts.some((post) => post.slug !== pilotSlug)).toBe(true);
  for (const post of posts) {
    const params = { slug: post.slug };
    const url = `https://ghandy.dev/blog/${post.slug}`;
    const title = `${post.title} — Ghandy`;
    expect(blogMetadata({ params })).toMatchObject({
      title,
      description: post.description,
      alternates: { canonical: url },
      keywords: post.tags,
      openGraph: {
        type: "article", url, title, tags: post.tags,
        publishedTime: post.date, modifiedTime: post.updatedDate ?? post.date,
      },
      twitter: { card: "summary_large_image", title },
    });
    if (post.slug === pilotSlug) continue;
    const html = renderPost(post.slug);
    expect(html).not.toContain("application/ld+json");
    expect(html).not.toMatch(/<article\b[^]*?By <a\b[^>]*href="\/about"/);
    const published = new Date(post.date).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
    });
    expect(html).toContain(`Published <time dateTime="${post.date}">${published}</time>`);
    expect(html).toMatch(/<a href="\/blog">Back to blog<\/a>/);
  }
});

it("preserves JSON-LD keys and values containing HTML delimiters and Unicode separators", async () => {
  const { SeoJsonLd } = await import("../components/seo-json-ld");
  const data = {
    "<key>": ["</ScRiPt>", "<!--", "-->", "\u2028\u2029", "\\u003c"],
  };
  const html = renderToStaticMarkup(createElement(SeoJsonLd, { data }));
  const source = jsonLdText(html);
  expect(source).not.toContain("<");
  expect(html.match(/<\/script\s*>/gi)).toHaveLength(1);
  expect(JSON.parse(source)).toEqual(data);
});
