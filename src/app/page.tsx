import React from "react";
import Link from "next/link";
import { HeroSection } from "@/components/home/HeroSection";
import { LatestAnalysisFeed } from "@/components/home/LatestAnalysisFeed";
import { NewsletterForm } from "@/components/newsletter/NewsletterForm";
import { ComingSoonNotice } from "@/components/ui/ComingSoonNotice";
import {
  getSiteSettings,
  listArticleCategories,
  listPublicPublications,
  listPublishedArticles,
  listResearchAreas,
} from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, featuredRes, latestRes, perspectivesRes, categories, researchAreas, publications] =
    await Promise.all([
      getSiteSettings(),
      listPublishedArticles({ featuredOnly: true, limit: 4 }),
      listPublishedArticles({ limit: 6 }),
      listPublishedArticles({ perspectivesOnly: true, limit: 3 }),
      listArticleCategories(),
      listResearchAreas(),
      listPublicPublications(),
    ]);

  const featuredArticles = featuredRes.items.slice(0, 4);
  const featuredPubs = publications.slice(0, 5);

  return (
    <div className="bg-[#F6F1E3] text-[#111111]">
      <HeroSection
        title={settings.siteTitle}
        tagline={settings.tagline}
      />

      <div className="mx-auto max-w-5xl divide-y divide-[#4A3522]/45 px-4 sm:px-6">
        {/* Featured Analysis */}
        <section className="py-9">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#2C1E12] pb-2">
            <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">
              Featured Analysis
            </h2>
            <Link href="/research" className="text-xs font-bold text-[#4A3522] underline hover:text-[#111111]">
              All Research →
            </Link>
          </div>

          {featuredArticles.length === 0 ? (
            <div className="mt-4">
              <ComingSoonNotice />
            </div>
          ) : (
            <ol className="divide-y divide-[#4A3522]/25">
              {featuredArticles.map((article, idx) => (
                <li key={article.id} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px] text-[#4A3522]">
                    <span className="font-bold uppercase">
                      [{String(idx + 1).padStart(2, "0")}] {article.categoryName}
                    </span>
                    <span>
                      {formatInstitutionalDate(article.publishedAt || article.createdAt)} ·{" "}
                      {article.readingTimeMinutes} min
                    </span>
                  </div>
                  <Link href={`/research/${article.slug}`} className="mt-1 block hover:underline">
                    <h3 className="text-base font-bold text-[#111111]">{article.title}</h3>
                  </Link>
                  <p className="mt-1 text-xs leading-relaxed text-[#2C1E12]">
                    {article.abstract}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4A3522]">
                    <span>{article.authorName}</span>
                    <Link href={`/research/${article.slug}`} className="font-bold text-[#111111] underline">
                      Read Analysis →
                    </Link>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* Latest Intelligence & Analysis */}
        <section className="py-9">
          <div className="mb-4 border-b border-[#2C1E12] pb-2">
            <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">
              Latest Intelligence &amp; Analysis
            </h2>
          </div>
          <LatestAnalysisFeed
            initialArticles={latestRes.items}
            totalCount={latestRes.total}
            categories={categories}
          />
        </section>

        {/* TDD Perspective */}
        <section className="py-9">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#2C1E12] pb-2">
            <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">
              TDD Perspective
            </h2>
            <Link href="/intelligence" className="text-xs font-bold text-[#4A3522] underline hover:text-[#111111]">
              Intelligence Desk →
            </Link>
          </div>

          {perspectivesRes.items.length === 0 ? (
            <div className="mt-4">
              <ComingSoonNotice />
            </div>
          ) : (
            <ul className="divide-y divide-[#4A3522]/25">
              {perspectivesRes.items.map((item) => (
                <li key={item.id} className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-4">
                  <div className="min-w-0">
                    <span className="mr-2 text-[11px] font-bold uppercase text-[#4A3522]">
                      [{item.categoryName}]
                    </span>
                    <Link href={`/research/${item.slug}`} className="text-sm font-bold text-[#111111] hover:underline">
                      {item.title}
                    </Link>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#4A3522]">{item.authorName}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Research Areas */}
        <section className="py-9">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#2C1E12] pb-2">
            <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">
              Research Areas
            </h2>
            <Link href="/research" className="text-xs font-bold text-[#4A3522] underline hover:text-[#111111]">
              All Areas →
            </Link>
          </div>

          <div className="mt-3 grid gap-x-10 divide-y divide-[#4A3522]/25 md:grid-cols-2">
            {researchAreas.map((area, index) => (
              <Link
                key={area.id}
                href={`/research/areas/${area.slug}`}
                className="flex items-baseline gap-3 py-2.5 hover:bg-[#ECE2CC] px-2 transition-colors"
              >
                <span className="w-6 shrink-0 text-xs font-bold text-[#4A3522]">
                  {index + 1}.
                </span>
                <span className="text-sm font-bold text-[#111111] hover:underline">
                  {area.name}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Publications */}
        <section className="py-9">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#2C1E12] pb-2">
            <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">
              Featured Publications
            </h2>
            <Link href="/publications" className="text-xs font-bold text-[#4A3522] underline hover:text-[#111111]">
              Publication Library →
            </Link>
          </div>

          {featuredPubs.length === 0 ? (
            <div className="mt-4">
              <ComingSoonNotice />
            </div>
          ) : (
            <ul className="divide-y divide-[#4A3522]/25">
              {featuredPubs.map((pub) => (
                <li key={pub.id} className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-[#4A3522] uppercase">
                      {pub.publicationYear} · {pub.categoryName}
                    </p>
                    <Link href={`/publications/${pub.slug}`} className="mt-0.5 block text-sm font-bold text-[#111111] hover:underline">
                      {pub.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-[#2C1E12]">{pub.authorName}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-xs">
                    <Link
                      href={`/publications/${pub.slug}`}
                      className="border border-[#4A3522] bg-[#ECE2CC] px-3 py-1 font-bold text-[#111111] hover:bg-[#E5D9BF]"
                    >
                      Record
                    </Link>
                    <a
                      href={`/api/publications/${pub.id}/download`}
                      className="border border-[#2C1E12] bg-[#2C1E12] px-3 py-1 font-bold text-[#F6F1E3] hover:bg-[#111111]"
                    >
                      PDF
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Newsletter */}
        <section id="newsletter" className="py-9">
          <div className="border border-[#2C1E12] bg-[#ECE2CC] p-6">
            <h2 className="mb-4 text-lg font-bold text-[#111111] uppercase">
              Stay Informed. Think Independently.
            </h2>
            <NewsletterForm />
          </div>
        </section>
      </div>
    </div>
  );
}
