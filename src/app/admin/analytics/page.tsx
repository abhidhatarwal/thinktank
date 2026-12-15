import React from "react";
import { redirect } from "next/navigation";
import { canManageSiteAdministration } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { getAnalyticsSummaryAdmin, listPublicPublications, listPublishedArticles } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const session = await getCurrentSession();
  if (!session || !canManageSiteAdministration(session.user.roleSlug)) redirect("/admin");

  const [summary, articlesRes, publications] = await Promise.all([
    getAnalyticsSummaryAdmin(),
    listPublishedArticles({ limit: 20 }),
    listPublicPublications(),
  ]);

  const topArticles = [...articlesRes.items].sort((a, b) => b.viewCount - a.viewCount).slice(0, 6);
  const topPubs = [...publications].sort((a, b) => b.downloadCount - a.downloadCount).slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="border-b border-[#DFD8CA] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#101A2C]">Privacy-Conscious Analytics</h1>
        <p className="text-xs text-[#747D89]">Aggregated traffic, publication downloads, and topic interest without PII tracking.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="border border-[#DFD8CA] bg-white p-5">
          <p className="text-[11px] uppercase text-[#747D89]">Page Views</p>
          <p className="font-serif-display mt-1 text-3xl font-bold text-[#101A2C]">{summary.totalPageViews}</p>
        </div>
        <div className="border border-[#DFD8CA] bg-white p-5">
          <p className="text-[11px] uppercase text-[#747D89]">Article Reads</p>
          <p className="font-serif-display mt-1 text-3xl font-bold text-[#101A2C]">{summary.totalArticleViews}</p>
        </div>
        <div className="border border-[#DFD8CA] bg-white p-5">
          <p className="text-[11px] uppercase text-[#747D89]">PDF Downloads</p>
          <p className="font-serif-display mt-1 text-3xl font-bold text-[#101A2C]">{summary.totalPublicationDownloads}</p>
        </div>
        <div className="border border-[#DFD8CA] bg-white p-5">
          <p className="text-[11px] uppercase text-[#747D89]">Search Queries</p>
          <p className="font-serif-display mt-1 text-3xl font-bold text-[#101A2C]">{summary.totalSearches}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-[#DFD8CA] bg-white p-6">
          <h2 className="font-serif-display text-lg font-bold text-[#101A2C]">Most-Read Analysis</h2>
          <ul className="mt-3 divide-y divide-[#ECE7DC] text-xs">
            {topArticles.map((a) => (
              <li key={a.id} className="flex justify-between py-2.5">
                <span className="font-medium text-[#101A2C]">{a.title}</span>
                <span className="font-semibold text-[#B69A62]">{a.viewCount} views</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border border-[#DFD8CA] bg-white p-6">
          <h2 className="font-serif-display text-lg font-bold text-[#101A2C]">Most-Downloaded Publications</h2>
          <ul className="mt-3 divide-y divide-[#ECE7DC] text-xs">
            {topPubs.map((p) => (
              <li key={p.id} className="flex justify-between py-2.5">
                <span className="font-medium text-[#101A2C]">{p.title}</span>
                <span className="font-semibold text-[#B69A62]">{p.downloadCount} downloads</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
