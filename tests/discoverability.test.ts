import { describe, expect, it, vi } from "vite-plus/test";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import { loadBlogPosts, loadProjects } from "../lib/content";
import { SITE_URL } from "../lib/site-config";

const summaryPaths = ["/", "/about", "/blog", "/projects"];

function entryFor(path: string) {
  return sitemap().find((entry) => entry.url === `${SITE_URL}${path}`);
}

describe("sitemap discoverability contract", () => {
  it.each(summaryPaths)("omits lastmod on %s", (path) => {
    expect(entryFor(path)).toEqual({ url: `${SITE_URL}${path}` });
  });

  it("omits lastmod on project pages with only a publication date", () => {
    const entries = sitemap().filter((entry) => entry.url.startsWith(`${SITE_URL}/projects/`));
    expect(entries).toEqual(loadProjects().map(({ slug }) => ({ url: `${SITE_URL}/projects/${slug}` })));
  });

  it("uses the substantive update rather than the publication date for an updated article", () => {
    expect(entryFor("/blog/lessons-from-astro-cloudflare-portfolio")).toEqual({
      url: `${SITE_URL}/blog/lessons-from-astro-cloudflare-portfolio`,
      lastModified: new Date("2026-03-22T00:00:00.000Z"),
    });
  });

  it.each([false, true])("respects draft=%s for a generated article with no update date", async (draft) => {
    // Replace a generated input, not the loader that validates it and filters drafts.
    const modulePath = "../.generated/content/blog/getting-started-with-vinext.mjs";
    const slug = "sitemap-draft-fixture";
    const date = "2026-04-01T00:00:00.000Z";
    const url = `${SITE_URL}/blog/${slug}`;
    vi.resetModules();
    vi.doMock(modulePath, () => ({
      default: () => null,
      frontmatter: { title: "Sitemap fixture", description: "A test article", slug, date, draft },
      rawContent: "Fixture body",
    }));

    try {
      const { default: sitemapWithFixture } = await import("../app/sitemap");
      const entries = sitemapWithFixture().filter((entry) => entry.url === url);
      expect(entries).toEqual(draft ? [] : [{ url, lastModified: new Date(date) }]);
    } finally {
      vi.doUnmock(modulePath);
      vi.resetModules();
    }
  });

  it("preserves unique canonical URLs for the published catalog and existing crawler rules", () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/about`,
      `${SITE_URL}/blog`,
      ...loadBlogPosts().map(({ slug }) => `${SITE_URL}/blog/${slug}`),
      `${SITE_URL}/projects`,
      ...loadProjects().map(({ slug }) => `${SITE_URL}/projects/${slug}`),
    ]);
    expect(new Set(urls).size).toBe(urls.length);
    for (const entry of entries) {
      expect(entry).not.toHaveProperty("priority");
      expect(entry).not.toHaveProperty("changeFrequency");
    }
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: `${SITE_URL}/sitemap.xml`,
      host: SITE_URL,
    });
  });
});
