import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { LatestAnalysisFeed } from "@/components/home/LatestAnalysisFeed";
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
    <div className="bg-white">
      <section className="bg-[#101A2C] py-14 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-label-meta text-xs font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
            Research &amp; Analysis
          </p>
          <h1 className="font-serif-display mt-2 text-4xl font-bold">
            Strategic Research Archive
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E7E2D8]">
            Evidence-based analysis across geopolitics, national security, defence, open-source verification, international economics, technology, and historical statecraft.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <LatestAnalysisFeed
              initialArticles={articlesRes.items}
              totalCount={articlesRes.total}
              categories={categories}
            />
          </div>
          <aside className="lg:col-span-4 space-y-6">
            <div className="border border-[#DFD8CA] bg-[#FAF8F3] p-6">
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
