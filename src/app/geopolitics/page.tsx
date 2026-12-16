import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ComingSoonNotice } from "@/components/ui/ComingSoonNotice";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
import { listPublishedArticles, listRegions } from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Geopolitics",
  description: "Geopolitical power alignments, maritime corridors, and regional order analysis from TDD.",
};

export const dynamic = "force-dynamic";

export default async function GeopoliticsPage() {
  const [geoRes, irRes, regions] = await Promise.all([
    listPublishedArticles({ categorySlug: "geopolitics", limit: 12 }),
    listPublishedArticles({ categorySlug: "international-relations", limit: 12 }),
    listRegions(),
  ]);

  const combined = [...geoRes.items, ...irRes.items];

  return (
    <div className="bg-[#F6F1E3] text-[#111111]">
      <EditorialPageHeader
        kicker="Geopolitics & International Order"
        title="Geopolitics"
        description="Tracking structural shifts in state power, maritime chokepoints, minilateral coalitions, and cross-regional diplomacy."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          {combined.length === 0 ? (
            <ComingSoonNotice
              section="Geopolitics Desk"
              heading="Coming Soon"
              description="Geopolitical briefs and international order analyses are currently under editorial preparation."
            />
          ) : (
            <div className="divide-y divide-[#8A7359]">
              {combined.map((article) => (
                <article key={article.id} className="py-6 first:pt-0">
                  <span className="text-[11px] font-semibold tracking-wider text-[#4A3522] uppercase">
                    {article.categoryName}
                  </span>
                  <Link href={`/research/${article.slug}`} className="block mt-1">
                    <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12] hover:text-[#4A3522]">
                      {article.title}
                    </h2>
                  </Link>
                  <p className="mt-2 text-sm leading-relaxed text-[#3B2E22]">{article.abstract}</p>
                  <p className="mt-2 text-xs text-[#3B2E22]">
                    {article.authorName} · {formatInstitutionalDate(article.publishedAt || article.createdAt)}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        <aside className="min-w-0 lg:col-span-4 space-y-4">
          <div className="border-t-2 border-[#2C1E12] border-x border-b border-x-[#8A7359] border-b-[#8A7359] bg-[#F6F1E3] p-6">
            <h2 className="font-serif-display text-xl font-bold text-[#2C1E12]">Regional Hubs</h2>
            <div className="mt-4 space-y-2">
              {regions.map((r) => (
                <Link
                  key={r.id}
                  href={`/intelligence/regions/${r.slug}`}
                  className="flex items-center justify-between border-b border-[#8A7359] py-2 text-xs font-medium text-[#2C1E12] hover:text-[#4A3522]"
                >
                  {r.name}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
