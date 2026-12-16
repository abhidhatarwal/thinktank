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
    <div className="bg-[#FCFBF7] text-[#1C1915]">
      {/* Section A: 1830s Title-Page Masthead & Folio Sheet No. 1 */}
      <HeroSection
        title={settings.siteTitle}
        tagline={settings.tagline}
        statement={settings.heroStatement}
        leadArticle={leadArticle}
        secondaryDispatches={secondaryDispatches}
      />

      {/* Section B: Featured Analysis — Archival Broadsheet Columns */}
      <section className="border-b border-[#D8CEBA] bg-[#FCFBF7] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1C1915] pb-3.5">
            <div>
              <p className="font-typewriter text-[10.5px] font-bold tracking-[0.2em] text-[#8E7342] uppercase">
                Part I · Editorial Selection
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-semibold text-[#101A2C] sm:text-3xl">
                Featured Analysis
              </h2>
            </div>
            <Link
              href="/research"
              className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#101A2C] uppercase hover:text-[#8E7342]"
            >
              All Research <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {featuredArticles.length === 0 ? (
            <div className="mt-8">
              <ComingSoonNotice
                section="Featured Analysis"
                heading="Coming Soon"
                description="Selected analytical volumes and long-form factual assessments will be catalogued here upon editorial release."
              />
            </div>
          ) : (
            <div className="mt-8 grid divide-y divide-[#DDD5C3] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
              {featuredArticles.map((article, idx) => (
                <article
                  key={article.id}
                  className={`flex flex-col justify-between py-6 lg:py-0 ${
                    idx === 0 ? "lg:pr-6" : idx === featuredArticles.length - 1 ? "lg:pl-6" : "lg:px-6"
                  }`}
                >
                  <div>
                    <div className="font-typewriter flex items-center justify-between gap-2 text-[10.5px] uppercase tracking-[0.14em]">
                      <span className="font-bold text-[#8E7342]">
                        Folio {ROMAN_NUMERALS[idx] ?? idx + 1} · {article.categoryName}
                      </span>
                      <span className="text-[#6C655B]">{article.readingTimeMinutes} min</span>
                    </div>
                    <Link href={`/research/${article.slug}`} className="mt-3 block group">
                      <h3 className="font-serif-display text-xl font-semibold leading-snug text-[#101A2C] group-hover:text-[#8E7342] transition-colors">
                        {article.title}
                      </h3>
                    </Link>
                    <p className="mt-2.5 line-clamp-3 text-[15px] leading-relaxed text-[#38332C]">
                      {article.abstract}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[#E6DEC9] pt-3 text-xs text-[#6C655B]">
                    <p className="font-serif-display italic font-medium text-[#1C1915]">
                      {article.authorName}
                    </p>
                    <p className="font-typewriter mt-0.5 text-[10.5px]">
                      {formatInstitutionalDate(article.publishedAt || article.createdAt)}
                    </p>
                    <Link
                      href={`/research/${article.slug}`}
                      className="font-typewriter mt-2.5 inline-flex items-center gap-1 text-[11px] font-bold text-[#101A2C] uppercase tracking-wider hover:text-[#8E7342]"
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

      {/* Section C & F: Reading Room Ledger + TDD Perspective */}
      <section className="border-b border-[#D8CEBA] bg-[#FAF7EE] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8 lg:border-r lg:border-[#D5CCB9] lg:pr-10">
              <p className="font-typewriter text-[10.5px] font-bold tracking-[0.2em] text-[#8E7342] uppercase">
                Part II · Public Reading Room Ledger
              </p>
              <h2 className="font-serif-display mt-1 mb-6 text-2xl font-semibold text-[#101A2C] sm:text-3xl">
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
              <div className="border-t-2 border-[#101A2C] border-x border-b border-x-[#C9BFA9] border-b-[#C9BFA9] bg-[#F4EFE4] p-6">
                <p className="font-typewriter text-[10.5px] font-bold tracking-[0.2em] text-[#6C655B] uppercase">
                  Editorial Commentary
                </p>
                <h2 className="font-serif-display mt-1 text-2xl font-semibold text-[#101A2C]">
                  TDD Perspective
                </h2>
                <p className="mt-2 text-[15px] leading-relaxed text-[#38332C]">
                  Original institutional viewpoints on historical precedents, verification standards, and structural shifts.
                </p>

                {perspectivesRes.items.length === 0 ? (
                  <div className="mt-5 border-t border-[#C9BFA9] pt-4 text-sm leading-relaxed text-[#3D372F]">
                    <p className="font-serif-display font-semibold italic text-[#101A2C]">Coming Soon</p>
                    <p className="mt-1">
                      Forthcoming editorial commentary and archival notes are in preparation.
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 space-y-5 divide-y divide-[#D0C6B2]">
                    {perspectivesRes.items.map((item) => (
                      <div key={item.id} className="pt-4 first:pt-0">
                        <span className="font-typewriter text-[10px] font-bold tracking-widest text-[#8E7342] uppercase">
                          {item.categoryName}
                        </span>
                        <Link href={`/research/${item.slug}`} className="mt-1 block group">
                          <h3 className="font-serif-display text-lg font-semibold leading-snug text-[#101A2C] group-hover:text-[#8E7342]">
                            {item.title}
                          </h3>
                        </Link>
                        <p className="mt-1 font-serif-display text-xs italic text-[#5B544B]">
                          {item.authorName}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6 border-t border-[#C9BFA9] pt-4">
                  <Link
                    href="/intelligence"
                    className="font-typewriter inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#101A2C] uppercase hover:text-[#8E7342]"
                  >
                    Open TDD Intelligence Desk <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Section D: Research Areas — Table of Contents / Catalogue of Subjects */}
      <section className="border-b border-[#D8CEBA] bg-[#FCFBF7] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1C1915] pb-3.5">
            <div>
              <p className="font-typewriter text-[10.5px] font-bold tracking-[0.2em] text-[#8E7342] uppercase">
                Part III · Catalogue of Subjects
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-semibold text-[#101A2C] sm:text-3xl">
                Research Areas
              </h2>
            </div>
            <Link
              href="/research"
              className="font-typewriter text-xs font-bold tracking-wider text-[#101A2C] uppercase hover:text-[#8E7342]"
            >
              Browse Full Index →
            </Link>
          </div>

          <div className="mt-6 grid gap-x-12 divide-y divide-[#E3DAC6] md:grid-cols-2">
            {researchAreas.map((area, index) => (
              <Link
                key={area.id}
                href={`/research/areas/${area.slug}`}
                className="group flex items-start gap-4 py-5 transition-colors hover:bg-[#FAF7EE] md:px-3"
              >
                <span className="font-serif-display w-8 shrink-0 pt-0.5 text-lg font-semibold text-[#8E7342]">
                  {ROMAN_NUMERALS[index] ?? `${index + 1}.`}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif-display text-lg font-semibold text-[#101A2C] group-hover:text-[#8E7342]">
                    {area.name}
                  </h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-[#3D372F]">
                    {area.shortDescription}
                  </p>
                </div>
                <ArrowRight className="mt-1.5 h-4 w-4 shrink-0 text-[#6C655B] group-hover:text-[#101A2C]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section E: Featured Publications — Bound Library Volumes */}
      <section className="border-b border-[#D5CCB9] bg-[#F4EFE4] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#1C1915] pb-3.5">
            <div>
              <p className="font-typewriter text-[10.5px] font-bold tracking-[0.2em] text-[#8E7342] uppercase">
                Part IV · Reports &amp; Returns Library
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-semibold text-[#101A2C] sm:text-3xl">
                Featured Publications
              </h2>
            </div>
            <Link
              href="/publications"
              className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#101A2C] uppercase hover:text-[#8E7342]"
            >
              Publication Library <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {featuredPubs.length === 0 ? (
            <div className="mt-8">
              <ComingSoonNotice
                section="Publication Library"
                heading="Coming Soon"
                description="Printed research papers, policy briefs, monographs, and returns are currently in editorial preparation."
              />
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {featuredPubs.map((pub, idx) => (
                <div
                  key={pub.id}
                  className="flex flex-col justify-between border-l-4 border-[#101A2C] border-y border-r border-y-[#C9BFA9] border-r-[#C9BFA9] bg-[#FCFBF7] p-5"
                >
                  <div>
                    <div className="font-typewriter flex items-center justify-between text-[10.5px] text-[#6C655B]">
                      <span className="font-bold tracking-wider text-[#8E7342] uppercase">
                        {pub.categoryName}
                      </span>
                      <span>
                        VOL. 0{idx + 1} · {pub.publicationYear}
                      </span>
                    </div>
                    <Link href={`/publications/${pub.slug}`} className="mt-3 block group">
                      <h3 className="font-serif-display text-lg font-semibold leading-snug text-[#101A2C] group-hover:text-[#8E7342]">
                        {pub.title}
                      </h3>
                    </Link>
                    <p className="mt-2.5 line-clamp-3 text-[14.5px] leading-relaxed text-[#38332C]">
                      {pub.abstract}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-[#E2D9C6] pt-3">
                    <p className="font-serif-display text-xs italic font-medium text-[#1C1915]">
                      {pub.authorName}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <Link
                        href={`/publications/${pub.slug}`}
                        className="font-typewriter inline-flex items-center gap-1 text-[11px] font-bold text-[#101A2C] hover:text-[#8E7342]"
                      >
                        <FileText className="h-3.5 w-3.5" /> Record &amp; Citation
                      </Link>
                      <a
                        href={`/api/publications/${pub.id}/download`}
                        className="font-typewriter inline-flex items-center gap-1 border border-[#1C1915] bg-[#FAF7EE] px-2.5 py-1 text-[10.5px] font-bold text-[#1C1915] hover:bg-[#101A2C] hover:text-[#FAF7EE] transition-colors"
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
      <section className="border-b border-[#D8CEBA] bg-[#FCFBF7] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 border-t-2 border-[#1C1915] pt-8 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7">
              <p className="font-typewriter text-[10.5px] font-bold tracking-[0.2em] text-[#8E7342] uppercase">
                Part V · Institutional Charter
              </p>
              <h2 className="font-serif-display mt-2 text-2xl font-semibold text-[#101A2C] sm:text-3xl">
                Independence, Evidence, and Archival Clarity
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-[#24201B]">
                {settings.institutionalSummary}
              </p>
              <blockquote className="mt-5 border-l-2 border-[#8E7342] pl-4 font-serif-display text-xl italic text-[#101A2C]">
                &ldquo;Not everything is as it appears. Understanding requires looking beyond the obvious.&rdquo;
              </blockquote>
              <Link
                href="/about"
                className="font-typewriter mt-7 inline-flex items-center gap-2 bg-[#101A2C] px-6 py-3 text-xs font-bold tracking-[0.14em] text-[#FAF7EE] uppercase hover:bg-[#1C2C49]"
              >
                Learn About Our Institution <ArrowRight className="h-3.5 w-3.5 text-[#B69A62]" />
              </Link>
            </div>

            <div className="min-w-0 lg:col-span-5 lg:border-l lg:border-[#D5CCB9] lg:pl-8 space-y-5">
              <div className="border-b border-[#E3DAC6] pb-4">
                <h3 className="font-serif-display text-lg font-semibold text-[#101A2C]">
                  I. Non-Partisan Governance
                </h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[#3D372F]">
                  TDD represents no government, political party, military formation, or intelligence service.
                </p>
              </div>
              <div className="border-b border-[#E3DAC6] pb-4">
                <h3 className="font-serif-display text-lg font-semibold text-[#101A2C]">
                  II. Evidentiary Standards
                </h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[#3D372F]">
                  Every dataset and open-source assessment discloses primary sources, verification methodology, and factual limits.
                </p>
              </div>
              <div>
                <h3 className="font-serif-display text-lg font-semibold text-[#101A2C]">
                  III. Editorial Review
                </h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[#3D372F]">
                  Manuscripts undergo disciplined review distinguishing corroborated evidence from interpretation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section H: Newsletter — Library Dispatch Registry */}
      <section id="newsletter" className="bg-[#101A2C] py-16 text-[#F4EFE4]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 lg:col-span-5">
              <p className="font-typewriter text-[10.5px] font-bold tracking-[0.2em] text-[#B69A62] uppercase">
                Dispatch Registry
              </p>
              <h2 className="font-serif-display mt-2 text-3xl font-semibold text-white">
                Stay Informed. Think Independently.
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#DED8CA]">
                Receive carefully verified monographs, strategic analysis, and archival releases curated for readers of record.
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
