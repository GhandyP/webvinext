import Link from "vinext/shims/link";
import { notFound } from "vinext/shims/navigation";

import { PageShell } from "../../../components/page-shell";
import { getBlogPostBySlug, loadBlogPosts, mdxComponents } from "../../../lib/content";
import { buildMetadata } from "../../../lib/seo";

interface BlogPostPageProps {
  params: {
    slug: string;
  };
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function generateStaticParams() {
  return loadBlogPosts().map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: BlogPostPageProps) {
  const post = getBlogPostBySlug(params.slug);

  if (post === null) {
    return {};
  }

  const seoData = buildMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    ogType: "article",
    publishedTime: post.date,
    modifiedTime: post.updatedDate ?? post.date,
    tags: post.tags,
    ...(post.cover ? { ogImage: post.cover } : {}),
  });

  return {
    title: seoData.title,
    description: seoData.description,
    alternates: {
      canonical: seoData.canonical,
    },
    keywords: post.tags,
    openGraph: seoData.openGraph,
    twitter: seoData.twitter,
  };
}

export default function BlogPostPage({ params }: BlogPostPageProps) {
  const post = getBlogPostBySlug(params.slug);

  if (post === null) {
    notFound();
  }

  const Content = post.Content;

  return (
    <PageShell currentPath={`/blog/${post.slug}`}>
      <article className="article-page">
        <header className="article-hero" aria-labelledby="article-title">
          <p className="article-note">Blog / Article</p>
          <h1 id="article-title" className="article-hero__title">
            {post.title}
          </h1>
          <p className="article-hero__lede">{post.description}</p>

          <div className="article-meta">
            <span>
              Published <time dateTime={post.date}>{formatDate(post.date)}</time>
            </span>

            {post.updatedDate ? (
              <span>
                Updated <time dateTime={post.updatedDate}>{formatDate(post.updatedDate)}</time>
              </span>
            ) : null}
          </div>

          {post.tags.length > 0 ? (
            <ul className="article-tags" aria-label="Article topics">
              {post.tags.map((tag) => (
                <li key={tag}>#{tag}</li>
              ))}
            </ul>
          ) : null}

          <div className="article-hero__actions">
            <Link className="article-secondary-link" href="/blog">
              Back to all articles
            </Link>
          </div>
        </header>

        <div className="article-body rich-copy">
          <Content components={mdxComponents} />
        </div>

        <nav className="article-return" aria-label="Article navigation">
          <Link href="/blog">Back to blog</Link>
          <Link href="/projects">Explore projects</Link>
          <Link href="/">Return home</Link>
        </nav>
      </article>
    </PageShell>
  );
}
