export function SeoJsonLd({ data }: { data: Record<string, unknown> }) {
  // Keep content from terminating the script element without changing its JSON value.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
