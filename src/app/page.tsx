import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Download, FileText, Globe2, ShieldCheck } from "lucide-react";
import { HeroSection } from "@/components/home/HeroSection";
import { LatestAnalysisFeed } from "@/components/home/LatestAnalysisFeed";
import { NewsletterForm } from "@/components/newsletter/NewsletterForm";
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
  const featuredPubs = publications.slice(0, 4);

  return (
    <div>
      {/* Section A: Hero */}
      <HeroSection
        title={settings.siteTitle}
        tagline={settings.tagline}
        statement={settings.heroStatement}
      />

      {/* Section B: Featured Analysis */}
      <section className="bg-white py-16 border-b border-[#E5DFD3]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#101A2C] pb-4">
            <div>
              <p className="font-label-meta text-[11px] font-semibold tracking-[0.2em] text-[#B69A62] uppercase">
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

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {featuredArticles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col border border-[#E4DFD4] bg-white hover:border-[#B69A62] transition-colors"
              >
                <Link href={`/research/${article.slug}`} className="block overflow-hidden bg-[#101A2C]">
                  <img
                    src={article.coverImageUrl || "/covers/cover-maritime.svg"}
                    alt={article.coverImageAlt || article.title}
                    className="h-44 w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <span className="font-label-meta text-[10px] font-semibold tracking-[0.18em] text-[#B69A62] uppercase">
                    {article.categoryName}
                  </span>
                  <Link href={`/research/${article.slug}`} className="mt-2 block">
                    <h3 className="font-serif-display text-lg font-bold leading-snug text-[#101A2C] hover:text-[#B69A62]">
                      {article.title}
                    </h3>
                  </Link>
                  <p className="mt-2.5 line-clamp-3 flex-1 text-xs leading-relaxed text-[#4A515B]">
                    {article.abstract}
                  </p>
                  <div className="mt-4 border-t border-[#ECE7DC] pt-3 text-[11px] text-[#747D89]">
                    <p className="font-medium text-[#17191D]">{article.authorName}</p>
                    <p className="mt-0.5">
                      {formatInstitutionalDate(article.publishedAt || article.createdAt)} ·{" "}
                      {article.readingTimeMinutes} min read
                    </p>
                    <Link
                      href={`/research/${article.slug}`}
                      className="mt-2.5 inline-flex items-center gap-1 font-semibold text-[#101A2C] uppercase tracking-wider hover:text-[#B69A62]"
                    >
                      Read Analysis <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section C: Latest Intelligence & Analysis */}
      <section className="bg-[#FAF8F3] py-16 border-b border-[#E5DFD3]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-8">
              <p className="font-label-meta text-[11px] font-semibold tracking-[0.2em] text-[#B69A62] uppercase">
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

            {/* Section F: TDD Perspective sidebar column */}
            <aside className="lg:col-span-4">
              <div className="border border-[#DFD8CA] bg-[#101A2C] p-6 text-white">
                <p className="font-label-meta text-[11px] font-semibold tracking-[0.2em] text-[#B69A62] uppercase">
                  Institutional Viewpoints
                </p>
                <h2 className="font-serif-display mt-1 text-2xl font-bold text-white">
                  TDD Perspective
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#D8D3C8]">
                  Original essays examining long-term strategic shifts, evidentiary discipline, and institutional resilience.
                </p>

                <div className="mt-6 space-y-5 divide-y divide-[#243451]">
                  {perspectivesRes.items.map((item) => (
                    <div key={item.id} className="pt-4 first:pt-0">
                      <span className="font-label-meta text-[10px] tracking-widest text-[#B69A62] uppercase">
                        {item.categoryName}
                      </span>
                      <Link href={`/research/${item.slug}`} className="mt-1 block">
                        <h3 className="font-serif-display text-base font-semibold text-white hover:text-[#B69A62]">
                          {item.title}
                        </h3>
                      </Link>
                      <p className="mt-1.5 text-xs text-[#A9B2BE]">{item.authorName}</p>
                    </div>
                  ))}
                </div>

                <Link
                  href="/intelligence"
                  className="mt-6 flex items-center justify-between border border-[#B69A62]/60 px-4 py-2.5 text-xs font-semibold tracking-wider text-[#B69A62] uppercase hover:bg-[#B69A62] hover:text-[#101A2C] transition-colors"
                >
                  Open TDD Intelligence Desk
                  <Globe2 className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Section D: Research Areas */}
      <section className="bg-white py-16 border-b border-[#E5DFD3]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border-b border-[#101A2C] pb-4">
            <p className="font-label-meta text-[11px] font-semibold tracking-[0.2em] text-[#B69A62] uppercase">
              Ten Core Programmes
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#101A2C] sm:text-3xl">
              Research Areas
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {researchAreas.map((area, index) => (
              <Link
                key={area.id}
                href={`/research/areas/${area.slug}`}
                className="group flex flex-col justify-between border border-[#E4DFD4] bg-[#FAF8F3] p-5 hover:border-[#101A2C] hover:bg-white transition-colors"
              >
                <div>
                  <span className="font-label-meta text-[11px] font-semibold text-[#B69A62]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-serif-display mt-2 text-base font-bold text-[#101A2C] group-hover:text-[#B69A62]">
                    {area.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4A515B]">
                    {area.shortDescription}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold tracking-wider text-[#101A2C] uppercase">
                  Explore <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section E: Featured Publications */}
      <section className="bg-[#F4F0E7] py-16 border-b border-[#DFD8CA]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#101A2C] pb-4">
            <div>
              <p className="font-label-meta text-[11px] font-semibold tracking-[0.2em] text-[#B69A62] uppercase">
                Institutional Repository
              </p>
              <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#101A2C] sm:text-3xl">
                Featured Publications
              </h2>
            </div>
            <Link
              href="/publications"
              className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#101A2C] uppercase hover:text-[#B69A62]"
            >
              Browse Publication Library <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {featuredPubs.map((pub) => (
              <div key={pub.id} className="flex flex-col justify-between border border-[#D8D1C5] bg-white p-5">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#747D89]">
                    <span className="font-label-meta font-semibold tracking-wider text-[#B69A62] uppercase">
                      {pub.categoryName}
                    </span>
                    <span>{pub.publicationYear}</span>
                  </div>
                  <Link href={`/publications/${pub.slug}`} className="mt-2 block">
                    <h3 className="font-serif-display text-lg font-bold leading-snug text-[#101A2C] hover:text-[#B69A62]">
                      {pub.title}
                    </h3>
                  </Link>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#4A515B]">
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
                      <FileText className="h-3.5 w-3.5" /> Details
                    </Link>
                    <a
                      href={`/api/publications/${pub.id}/download`}
                      className="inline-flex items-center gap-1 bg-[#101A2C] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1E2E4A]"
                    >
                      <Download className="h-3 w-3 text-[#B69A62]" /> PDF
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section G: About TDD */}
      <section className="bg-white py-16 border-b border-[#E5DFD3]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 border border-[#DFD8CA] bg-[#FAF8F3] p-8 lg:grid-cols-12 lg:p-12">
            <div className="lg:col-span-7">
              <p className="font-label-meta text-[11px] font-semibold tracking-[0.2em] text-[#B69A62] uppercase">
                Institutional Mandate
              </p>
              <h2 className="font-serif-display mt-2 text-2xl font-bold text-[#101A2C] sm:text-3xl">
                Independence, Evidence, and Strategic Clarity
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#17191D] sm:text-base">
                {settings.institutionalSummary}
              </p>
              <p className="mt-3 text-sm italic text-[#4A515B]">
                &ldquo;Not everything is as it appears. Understanding requires looking beyond the obvious.&rdquo;
              </p>
              <Link
                href="/about"
                className="mt-6 inline-flex items-center gap-2 bg-[#101A2C] px-6 py-3 text-xs font-semibold tracking-widest text-white uppercase hover:bg-[#1C2C49]"
              >
                Learn About Our Institution <ArrowRight className="h-4 w-4 text-[#B69A62]" />
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
              <div className="border border-[#E4DFD4] bg-white p-5">
                <ShieldCheck className="h-5 w-5 text-[#B69A62]" />
                <h3 className="font-serif-display mt-3 text-base font-bold text-[#101A2C]">
                  Non-Partisan &amp; Independent
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4A515B]">
                  No representation of any government, political party, military unit, or intelligence service.
                </p>
              </div>
              <div className="border border-[#E4DFD4] bg-white p-5">
                <BookOpen className="h-5 w-5 text-[#B69A62]" />
                <h3 className="font-serif-display mt-3 text-base font-bold text-[#101A2C]">
                  Lawful Open-Source Rigour
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4A515B]">
                  Every dataset and assessment states its public sources, methodology, and analytical limits.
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
            <div className="lg:col-span-5">
              <p className="font-label-meta text-[11px] font-semibold tracking-[0.2em] text-[#B69A62] uppercase">
                TDD Research Dispatches
              </p>
              <h2 className="font-serif-display mt-2 text-3xl font-bold text-white">
                Stay Informed. Think Independently.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#D8D3C8]">
                Receive carefully curated research, strategic analysis and important developments shaping the world.
              </p>
            </div>
            <div className="lg:col-span-7">
              <NewsletterForm dark />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
