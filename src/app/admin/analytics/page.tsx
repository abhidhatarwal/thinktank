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
    <div className="space-y-8 text-[#111111]">
      <div className="border-b border-[#2C1E12] pb-4">
        <h1 className="text-2xl font-bold tracking-wider text-[#111111] uppercase">Privacy-Conscious Analytics</h1>
        <p className="text-xs text-[#4A3522]">Aggregated traffic, publication downloads, and topic interest without PII tracking.</p>
      </div>

      <div className="grid border border-[#4A3522] bg-[#E4DDD0] sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#4A3522]/35">
        <div className="p-5">
          <p className="text-[11px] font-bold uppercase text-[#4A3522]">Page Views</p>
          <p className="mt-1 text-2xl font-bold text-[#111111]">{summary.totalPageViews}</p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-bold uppercase text-[#4A3522]">Article Reads</p>
          <p className="mt-1 text-2xl font-bold text-[#111111]">{summary.totalArticleViews}</p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-bold uppercase text-[#4A3522]">PDF Downloads</p>
          <p className="mt-1 text-2xl font-bold text-[#111111]">{summary.totalPublicationDownloads}</p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-bold uppercase text-[#4A3522]">Search Queries</p>
          <p className="mt-1 text-2xl font-bold text-[#111111]">{summary.totalSearches}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-[#4A3522] bg-[#E4DDD0] p-6">
          <h2 className="border-b border-[#2C1E12] pb-2 text-base font-bold tracking-wider text-[#111111] uppercase">Most-Read Analysis</h2>
          <ul className="mt-3 divide-y divide-[#4A3522]/25 text-xs">
            {topArticles.map((a) => (
              <li key={a.id} className="flex justify-between py-2.5">
                <span className="font-bold text-[#111111]">{a.title}</span>
                <span className="font-bold text-[#4A3522]">{a.viewCount} views</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border border-[#4A3522] bg-[#E4DDD0] p-6">
          <h2 className="border-b border-[#2C1E12] pb-2 text-base font-bold tracking-wider text-[#111111] uppercase">Most-Downloaded Publications</h2>
          <ul className="mt-3 divide-y divide-[#4A3522]/25 text-xs">
            {topPubs.map((p) => (
              <li key={p.id} className="flex justify-between py-2.5">
                <span className="font-bold text-[#111111]">{p.title}</span>
                <span className="font-bold text-[#4A3522]">{p.downloadCount} downloads</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
