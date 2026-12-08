import { loadBlogPosts, loadProjects } from "../lib/content";
import { buildCanonicalUrl } from "../lib/seo";

function toDate(value: string): Date {
  return new Date(value);
}

export default function sitemap() {
  const posts = loadBlogPosts();
  const projects = loadProjects();

  return [
    {
      url: buildCanonicalUrl("/"),
    },
    {
      url: buildCanonicalUrl("/about"),
    },
    {
      url: buildCanonicalUrl("/blog"),
    },
    ...posts.map((post) => ({
      url: buildCanonicalUrl(`/blog/${post.slug}`),
      lastModified: toDate(post.updatedDate ?? post.date),
    })),
    {
      url: buildCanonicalUrl("/projects"),
    },
    ...projects.map((project) => ({
      url: buildCanonicalUrl(`/projects/${project.slug}`),
    })),
  ];
}
