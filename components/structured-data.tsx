export function StructuredData({ data }: { data: object | object[] }) {
  // Escape `<` so content can never break out of the script element.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
