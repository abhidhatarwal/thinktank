import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ComingSoonNotice } from "@/components/ui/ComingSoonNotice";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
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
    <div className="bg-[#EDE7DB] text-[#111111]">
      <EditorialPageHeader
        kicker="Security, Defence & Strategy"
        title="Strategic Affairs"
        description="Examining grand strategy, deterrence credibility, defence industrial readiness, and lawful open-source verification standards."
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {combined.length === 0 ? (
          <ComingSoonNotice
            section="Strategic Affairs Desk"
            heading="Coming Soon"
            description="Strategic affairs papers, defence policy briefings, and deterrence analyses are forthcoming."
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
      </section>
    </div>
  );
}
