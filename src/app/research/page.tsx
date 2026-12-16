import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { LatestAnalysisFeed } from "@/components/home/LatestAnalysisFeed";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
import { listArticleCategories, listPublishedArticles, listResearchAreas } from "@/lib/services/repository";

export const metadata: Metadata = {
  title: "Research & Analysis",
  description: "Explore independent analytical essays, briefings, and ten core research programmes at TDD.",
};

export const dynamic = "force-dynamic";

export default async function ResearchIndexPage() {
  const [articlesRes, categories, areas] = await Promise.all([
    listPublishedArticles({ limit: 8 }),
    listArticleCategories(),
    listResearchAreas(),
  ]);

  return (
    <div className="bg-[#FCFBF7] text-[#1C1915]">
      <EditorialPageHeader
        kicker="Research & Analysis"
        title="Strategic Research Archive"
        description="Evidence-based analysis across geopolitics, national security, defence, open-source verification, international economics, technology, and historical statecraft."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <LatestAnalysisFeed
              initialArticles={articlesRes.items}
              totalCount={articlesRes.total}
              categories={categories}
            />
          </div>
          <aside className="min-w-0 lg:col-span-4 space-y-6">
            <div className="border-t-2 border-[#101A2C] border-x border-b border-x-[#DFD8CA] border-b-[#DFD8CA] bg-[#FAF8F3] p-6">
              <h2 className="font-serif-display text-xl font-bold text-[#101A2C]">
                Research Programmes
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {areas.map((area) => (
                  <li key={area.id}>
                    <Link
                      href={`/research/areas/${area.slug}`}
                      className="block border-b border-[#ECE7DC] pb-2 text-[#101A2C] hover:text-[#B69A62]"
                    >
                      {area.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
