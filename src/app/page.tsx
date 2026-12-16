import React from "react";
import Link from "next/link";
import { ArrowRight, Download, FileText } from "lucide-react";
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

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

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
  const leadArticle = featuredArticles[0] ?? latestRes.items[0] ?? null;
  const secondaryDispatches = latestRes.items.filter((a) => a.id !== leadArticle?.id).slice(0, 2);
  const featuredPubs = publications.slice(0, 4);

  return (
    <div className="bg-white">
      {/* Section A: Editorial Masthead & Lead Dossier */}
      <HeroSection
        title={settings.siteTitle}
        tagline={settings.tagline}
        statement={settings.heroStatement}
        leadArticle={leadArticle}
        secondaryDispatches={secondaryDispatches}
      />

      {/* Section B: Featured Analysis */}
      <section className="border-b border-[#E5DFD3] bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#101A2C] pb-3.5">
            <div>
              <p className="font-label-meta text-[10.5px] font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
                Editorial Selection
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#101A2C] sm:text-3xl">
                Featured Analysis
              </h2>
            </div>
            <Link
              href="/research"
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#101A2C] uppercase hover:text-[#B69A62]"
            >
              All Research <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {featuredArticles.length === 0 ? (
            <div className="mt-8">
              <ComingSoonNotice
                section="Featured Analysis"
                heading="Coming Soon"
                description="Editorially selected analytical papers and long-form strategic assessments will appear here upon publication."
              />
            </div>
          ) : (
            <div className="mt-8 grid divide-y divide-[#E5DFD3] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
              {featuredArticles.map((article, idx) => (
                <article
                  key={article.id}
                  className={`flex flex-col justify-between py-6 lg:py-0 ${
                    idx === 0 ? "lg:pr-6" : idx === featuredArticles.length - 1 ? "lg:pl-6" : "lg:px-6"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[10.5px] uppercase tracking-[0.18em]">
                      <span className="font-label-meta font-semibold text-[#B69A62]">
                        {article.categoryName}
                      </span>
                      <span className="text-[#747D89]">{article.readingTimeMinutes} min</span>
                    </div>
                    <Link href={`/research/${article.slug}`} className="mt-2.5 block group">
                      <h3 className="font-serif-display text-lg font-bold leading-snug text-[#101A2C] group-hover:text-[#B69A62] transition-colors">
                        {article.title}
                      </h3>
                    </Link>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#4A515B]">
                      {article.abstract}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[#ECE7DC] pt-3 text-[11px] text-[#747D89]">
                    <p className="font-medium text-[#17191D]">{article.authorName}</p>
                    <p className="mt-0.5">
                      {formatInstitutionalDate(article.publishedAt || article.createdAt)}
                    </p>
                    <Link
                      href={`/research/${article.slug}`}
                      className="mt-2 inline-flex items-center gap-1 font-semibold text-[#101A2C] uppercase tracking-wider hover:text-[#B69A62]"
                    >
                      Read Analysis <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section C & F: Latest Intelligence & Analysis + TDD Perspective */}
      <section className="border-b border-[#E5DFD3] bg-[#FAF8F3] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8 lg:border-r lg:border-[#DDD6C8] lg:pr-10">
              <p className="font-label-meta text-[10.5px] font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
                Continuous Dispatch
              </p>
              <h2 className="font-serif-display mt-1 mb-6 text-2xl font-bold text-[#101A2C] sm:text-3xl">
                Latest Intelligence &amp; Analysis
              </h2>
              <LatestAnalysisFeed
                initialArticles={latestRes.items}
                totalCount={latestRes.total}
                categories={categories}
              />
            </div>

            {/* Section F: TDD Perspective Leader Column */}
            <aside className="min-w-0 lg:col-span-4">
              <div className="border-l-4 border-[#B69A62] border-y border-r border-y-[#DDD6C8] border-r-[#DDD6C8] bg-[#F4F0E7] p-6">
                <p className="font-label-meta text-[10.5px] font-semibold tracking-[0.22em] text-[#747D89] uppercase">
                  Editorial Column
                </p>
                <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#101A2C]">
                  TDD Perspective
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#4A515B]">
                  Original institutional viewpoints on strategic theory, verification standards, and structural shifts.
                </p>

                {perspectivesRes.items.length === 0 ? (
                  <div className="mt-5 border-t border-[#D8D1C5] pt-4 text-xs leading-relaxed text-[#4A515B]">
                    <p className="font-semibold text-[#101A2C] uppercase tracking-wider">Coming Soon</p>
                    <p className="mt-1">
                      Forthcoming editorial commentary and institutional notes are in preparation.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 space-y-5 divide-y divide-[#D8D1C5]">
                    {perspectivesRes.items.map((item) => (
                      <div key={item.id} className="pt-4 first:pt-0">
                        <span className="font-label-meta text-[10px] font-semibold tracking-widest text-[#B69A62] uppercase">
                          {item.categoryName}
                        </span>
                        <Link href={`/research/${item.slug}`} className="mt-1 block group">
                          <h3 className="font-serif-display text-base font-bold leading-snug text-[#101A2C] group-hover:text-[#B69A62]">
                            {item.title}
                          </h3>
                        </Link>
                        <p className="mt-1.5 text-xs text-[#747D89]">{item.authorName}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6 border-t border-[#D8D1C5] pt-4">
                  <Link
                    href="/intelligence"
                    className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#101A2C] uppercase hover:text-[#B69A62]"
                  >
                    Open TDD Intelligence Desk <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Section D: Research Areas — Two-Column Institutional Syllabus Index */}
      <section className="border-b border-[#E5DFD3] bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#101A2C] pb-3.5">
            <div>
              <p className="font-label-meta text-[10.5px] font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
                Institutional Mandate · Ten Programmes
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#101A2C] sm:text-3xl">
                Research Areas
              </h2>
            </div>
            <Link
              href="/research"
              className="text-xs font-semibold tracking-wider text-[#101A2C] uppercase hover:text-[#B69A62]"
            >
              Browse Archive →
            </Link>
          </div>

          <div className="mt-6 grid gap-x-12 divide-y divide-[#ECE7DC] md:grid-cols-2">
            {researchAreas.map((area, index) => (
              <Link
                key={area.id}
                href={`/research/areas/${area.slug}`}
                className="group flex items-start gap-4 py-5 transition-colors hover:bg-[#FAF8F3] md:px-3"
              >
                <span className="font-serif-display w-8 shrink-0 pt-0.5 text-base font-bold text-[#B69A62]">
                  {ROMAN_NUMERALS[index] ?? `${index + 1}.`}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif-display text-lg font-bold text-[#101A2C] group-hover:text-[#B69A62]">
                    {area.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#4A515B]">
                    {area.shortDescription}
                  </p>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-[#747D89] group-hover:text-[#101A2C]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section E: Featured Publications — Bound Monograph & Folio Shelf */}
      <section className="border-b border-[#DFD8CA] bg-[#F4F0E7] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#101A2C] pb-3.5">
            <div>
              <p className="font-label-meta text-[10.5px] font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
                Monographs, Briefs &amp; Special Reports
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#101A2C] sm:text-3xl">
                Featured Publications
              </h2>
            </div>
            <Link
              href="/publications"
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#101A2C] uppercase hover:text-[#B69A62]"
            >
              Publication Library <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {featuredPubs.length === 0 ? (
            <div className="mt-8">
              <ComingSoonNotice
                section="Publication Library"
                heading="Coming Soon"
                description="Research papers, policy briefs, white papers, and special reports are currently in editorial review."
              />
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {featuredPubs.map((pub, idx) => (
                <div
                  key={pub.id}
                  className="flex flex-col justify-between border-l-4 border-[#101A2C] border-y border-r border-y-[#D8D1C5] border-r-[#D8D1C5] bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between text-[10.5px] text-[#747D89]">
                      <span className="font-label-meta font-semibold tracking-wider text-[#B69A62] uppercase">
                        {pub.categoryName}
                      </span>
                      <span className="font-mono">
                        TDD-0{idx + 1} · {pub.publicationYear}
                      </span>
                    </div>
                    <Link href={`/publications/${pub.slug}`} className="mt-2.5 block group">
                      <h3 className="font-serif-display text-lg font-bold leading-snug text-[#101A2C] group-hover:text-[#B69A62]">
                        {pub.title}
                      </h3>
                    </Link>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#4A515B]">
                      {pub.abstract}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[#ECE7DC] pt-3">
                    <p className="text-[11px] font-medium text-[#17191D]">{pub.authorName}</p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <Link
                        href={`/publications/${pub.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#101A2C] hover:text-[#B69A62]"
                      >
                        <FileText className="h-3.5 w-3.5" /> Citation &amp; Abstract
                      </Link>
                      <a
                        href={`/api/publications/${pub.id}/download`}
                        className="inline-flex items-center gap-1 border border-[#101A2C] px-2.5 py-1 text-[11px] font-semibold text-[#101A2C] hover:bg-[#101A2C] hover:text-white transition-colors"
                      >
                        <Download className="h-3 w-3" /> PDF
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Section G: About TDD — Institutional Charter & Colophon */}
      <section className="border-b border-[#E5DFD3] bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 border-t-2 border-[#101A2C] pt-8 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <p className="font-label-meta text-[10.5px] font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
                Institutional Charter
              </p>
              <h2 className="font-serif-display mt-2 text-2xl font-bold text-[#101A2C] sm:text-3xl">
                Independence, Evidence, and Strategic Clarity
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#17191D] sm:text-base">
                {settings.institutionalSummary}
              </p>
              <blockquote className="mt-4 border-l-2 border-[#B69A62] pl-4 font-serif-display text-base italic text-[#101A2C]">
                &ldquo;Not everything is as it appears. Understanding requires looking beyond the obvious.&rdquo;
              </blockquote>
              <Link
                href="/about"
                className="mt-6 inline-flex items-center gap-2 bg-[#101A2C] px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase hover:bg-[#1C2C49]"
              >
                Learn About Our Institution <ArrowRight className="h-3.5 w-3.5 text-[#B69A62]" />
              </Link>
            </div>

            <div className="min-w-0 lg:col-span-5 lg:border-l lg:border-[#E5DFD3] lg:pl-8 space-y-5">
              <div className="border-b border-[#ECE7DC] pb-4">
                <h3 className="font-serif-display text-base font-bold text-[#101A2C]">
                  Non-Partisan Governance
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4A515B]">
                  TDD represents no government, political party, military formation, or intelligence service.
                </p>
              </div>
              <div className="border-b border-[#ECE7DC] pb-4">
                <h3 className="font-serif-display text-base font-bold text-[#101A2C]">
                  Evidentiary Standards
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4A515B]">
                  Every dataset and open-source assessment discloses public sources, verification methodology, and analytical limits.
                </p>
              </div>
              <div>
                <h3 className="font-serif-display text-base font-bold text-[#101A2C]">
                  Editorial Review
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4A515B]">
                  Manuscripts undergo structured review separating corroborated public facts from working hypotheses.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section H: Newsletter */}
      <section id="newsletter" className="bg-[#101A2C] py-16 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 lg:col-span-5">
              <p className="font-label-meta text-[10.5px] font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
                TDD Research Dispatches
              </p>
              <h2 className="font-serif-display mt-2 text-3xl font-bold text-white">
                Stay Informed. Think Independently.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#D8D3C8]">
                Receive carefully curated research, strategic analysis and important developments shaping the world.
              </p>
            </div>
            <div className="min-w-0 lg:col-span-7">
              <NewsletterForm dark />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
