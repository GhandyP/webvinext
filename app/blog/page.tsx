import Link from "vinext/shims/link";

import { PageShell } from "../../components/page-shell";
import { loadBlogPosts } from "../../lib/content";
import { buildMetadata } from "../../lib/seo";

const seoData = buildMetadata({
  title: "Blog",
  description: "Essays on engineering, edge systems, platform decisions, and AI-assisted workflows.",
  path: "/blog",
});

export const metadata = {
  title: seoData.title,
  description: seoData.description,
  alternates: {
    canonical: seoData.canonical,
  },
  openGraph: seoData.openGraph,
  twitter: seoData.twitter,
};

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function BlogIndexPage() {
  const posts = loadBlogPosts();

  return (
    <PageShell currentPath="/blog">
      <div className="blog-page">
        <section className="blog-hero" aria-labelledby="blog-title">
          <p className="blog-note">Writing · Platform decisions &amp; field notes</p>
          <h1 id="blog-title" className="blog-hero__title">
            Blog
          </h1>
          <p className="blog-hero__lede">
            Writing that connects platform decisions, delivery habits, edge tooling, and the
            lessons behind real builds.
          </p>
        </section>

        {posts.length > 0 ? (
          <section className="blog-index" aria-labelledby="blog-index-title">
            <div className="blog-index__spread">
              <h2 id="blog-index-title" className="blog-index__title">
                Published articles
              </h2>
              <p className="blog-note">
                {posts.length} {posts.length === 1 ? "article" : "articles"}
              </p>
            </div>

            <ul className="blog-list">
              {posts.map((post) => (
                <li className="blog-entry" key={post.slug}>
                  <div className="blog-entry__meta">
                    <time className="blog-entry__date" dateTime={post.date}>
                      {formatDate(post.date)}
                    </time>
                    {post.updatedDate ? (
                      <span className="blog-entry__updated">
                        Updated <time dateTime={post.updatedDate}>{formatDate(post.updatedDate)}</time>
                      </span>
                    ) : null}
                  </div>

                  <div className="blog-entry__body">
                    <h3 className="blog-entry__title">
                      <Link className="blog-entry__link" href={`/blog/${post.slug}`} prefetch={false}>
                        {post.title}
                      </Link>
                    </h3>
                    <p className="blog-entry__description">{post.description}</p>
                    {post.tags.length > 0 ? (
                      <ul className="blog-entry__tags" aria-label="Article topics">
                        {post.tags.map((tag) => (
                          <li key={tag}>#{tag}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>

                  <div className="blog-entry__action" aria-hidden="true">
                    <span className="blog-entry__cue">Read article</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <section className="surface-raised empty-state muted">No posts published yet.</section>
        )}
      </div>
    </PageShell>
  );
}
