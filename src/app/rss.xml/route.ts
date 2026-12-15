import { listPublishedArticles } from "@/lib/services/repository";

export async function GET() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const { items } = await listPublishedArticles({ limit: 30 });

  const escapeXml = (str: string) =>
    str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const itemsXml = items
    .map(
      (a) => `
    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${baseUrl}/research/${a.slug}</link>
      <guid isPermaLink="true">${baseUrl}/research/${a.slug}</guid>
      <pubDate>${new Date(a.publishedAt || a.createdAt).toUTCString()}</pubDate>
      <description>${escapeXml(a.abstract)}</description>
      <category>${escapeXml(a.categoryName || "Research")}</category>
    </item>`
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Thuggee and Dacoity Department (TDD) — Insight Unveiled.</title>
    <link>${baseUrl}</link>
    <description>Independent research, geopolitical analysis, strategic affairs, and global intelligence briefings.</description>
    <language>en</language>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
    ${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=600",
    },
  });
}
