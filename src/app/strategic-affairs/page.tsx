import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { listPublishedArticles } from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Strategic Affairs",
  description: "Defence policy, national security, deterrence stability, and open-source strategic analysis from TDD.",
};

export const dynamic = "force-dynamic";

export default async function StrategicAffairsPage() {
  const [secRes, defRes, saRes] = await Promise.all([
    listPublishedArticles({ categorySlug: "national-security", limit: 10 }),
    listPublishedArticles({ categorySlug: "defence", limit: 10 }),
    listPublishedArticles({ categorySlug: "strategic-affairs", limit: 10 }),
  ]);

  const combined = [...saRes.items, ...secRes.items, ...defRes.items];

  return (
    <div className="bg-white">
      <section className="bg-[#101A2C] py-14 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="font-label-meta text-xs font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
            Security, Defence &amp; Strategy
          </p>
          <h1 className="font-serif-display mt-2 text-4xl font-bold">Strategic Affairs</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E7E2D8]">
            Examining grand strategy, deterrence credibility, defence industrial readiness, and lawful open-source verification standards.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 divide-y divide-[#E5DFD3]">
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
      </section>
    </div>
  );
}
