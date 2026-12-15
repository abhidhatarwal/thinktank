import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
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
    <div className="bg-white">
      <section className="bg-[#101A2C] py-14 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="font-label-meta text-xs font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
            Geopolitics &amp; International Order
          </p>
          <h1 className="font-serif-display mt-2 text-4xl font-bold">Geopolitics</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E7E2D8]">
            Tracking structural shifts in state power, maritime chokepoints, minilateral coalitions, and cross-regional diplomacy.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 divide-y divide-[#E5DFD3]">
          {combined.map((article) => (
            <article key={article.id} className="py-6 first:pt-0">
              <span className="text-[11px] font-semibold tracking-wider text-[#B69A62] uppercase">
                {article.categoryName}
              </span>
              <Link href={`/research/${article.slug}`} className="block mt-1">
                <h2 className="font-serif-display text-2xl font-bold text-[#101A2C] hover:text-[#B69A62]">
                  {article.title}
                </h2>
              </Link>
              <p className="mt-2 text-sm leading-relaxed text-[#4A515B]">{article.abstract}</p>
              <p className="mt-2 text-xs text-[#747D89]">
                {article.authorName} · {formatInstitutionalDate(article.publishedAt || article.createdAt)}
              </p>
            </article>
          ))}
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="border border-[#DFD8CA] bg-[#FAF8F3] p-6">
            <h2 className="font-serif-display text-xl font-bold text-[#101A2C]">Regional Hubs</h2>
            <div className="mt-4 space-y-2">
              {regions.map((r) => (
                <Link
                  key={r.id}
                  href={`/intelligence/regions/${r.slug}`}
                  className="flex items-center justify-between border-b border-[#ECE7DC] py-2 text-xs font-medium text-[#101A2C] hover:text-[#B69A62]"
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
