import { buildCanonicalUrl } from "./seo";
import { SITE_NAME, SOCIAL_LINKS } from "./site-config";

export const PROFILE_PATH = "/about";
export const PERSON_FRAGMENT = "person";
const profileUrl = buildCanonicalUrl(PROFILE_PATH);
const person = {
  "@type": "Person",
  "@id": `${profileUrl}#${PERSON_FRAGMENT}`,
  name: SITE_NAME,
  url: profileUrl,
};

export const profilePageJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: profileUrl,
  mainEntity: {
    ...person,
    // These same profile links are rendered by SiteFooter on /about.
    sameAs: SOCIAL_LINKS.map(({ href }) => href),
  },
};

export function blogPostingJsonLd(post: {
  slug: string;
  title: string;
  date: string;
  updatedDate?: string | undefined;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    url: buildCanonicalUrl(`/blog/${post.slug}`),
    headline: post.title,
    datePublished: post.date,
    ...(post.updatedDate ? { dateModified: post.updatedDate } : {}),
    author: person,
  };
}
