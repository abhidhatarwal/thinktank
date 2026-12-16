import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Article } from "@/lib/types";
import { formatInstitutionalDate } from "@/lib/utils";

interface HeroSectionProps {
  title: string;
  tagline: string;
  statement: string;
  leadArticle?: Article | null;
  secondaryDispatches?: Article[];
}

export function HeroSection({
  title,
  tagline,
  statement,
  leadArticle,
  secondaryDispatches = [],
}: HeroSectionProps) {
  return (
    <section className="border-b-2 border-[#101A2C] bg-[#FAF8F3]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Institutional Masthead */}
          <div className="min-w-0 lg:col-span-7 lg:border-r lg:border-[#DDD6C8] lg:pr-10">
            <div className="flex flex-wrap items-center gap-3 border-b border-[#DDD6C8] pb-3 text-[11px] tracking-[0.2em] text-[#747D89] uppercase">
              <span className="font-label-meta font-semibold text-[#101A2C]">
                Independent Strategic Analysis
              </span>
              <span aria-hidden="true">·</span>
              <span>Established Research Desk</span>
            </div>

            <h1 className="font-serif-display mt-6 text-3xl font-bold tracking-tight text-[#101A2C] uppercase sm:text-5xl lg:text-[3.1rem] lg:leading-[1.08]">
              {title}
            </h1>

            <p className="font-serif-display mt-3 text-2xl italic text-[#B69A62] sm:text-[1.75rem]">
              {tagline}
            </p>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#2C313A] sm:text-[1.0625rem]">
              {statement}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/research"
                className="inline-flex items-center gap-2 bg-[#101A2C] px-6 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#1D2D49] transition-colors"
              >
                Explore Research
                <ArrowRight className="h-3.5 w-3.5 text-[#B69A62]" />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 border border-[#101A2C] bg-white px-6 py-3 text-xs font-semibold tracking-[0.16em] text-[#101A2C] uppercase hover:bg-[#F4F0E7] transition-colors"
              >
                Discover TDD
              </Link>
            </div>
          </div>

          {/* Right Broadsheet Lead Dossier / Coming Soon Sheet */}
          <div className="min-w-0 lg:col-span-5">
            {leadArticle ? (
              <div className="border-t-2 border-[#101A2C] bg-white p-6 border-x border-b border-x-[#E4DFD4] border-b-[#E4DFD4]">
                <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-widest">
                  <span className="font-label-meta font-semibold text-[#B69A62]">
                    Lead Analysis · {leadArticle.categoryName}
                  </span>
                  <span className="text-[#747D89]">{leadArticle.readingTimeMinutes} min</span>
                </div>

                <Link href={`/research/${leadArticle.slug}`} className="mt-3 block group">
                  <h2 className="font-serif-display text-xl font-bold leading-snug text-[#101A2C] group-hover:text-[#B69A62] sm:text-2xl">
                    {leadArticle.title}
                  </h2>
                </Link>

                <p className="mt-2.5 text-xs leading-relaxed text-[#4A515B] sm:text-sm">
                  {leadArticle.abstract}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECE7DC] pt-3 text-xs text-[#747D89]">
                  <span className="font-medium text-[#17191D]">{leadArticle.authorName}</span>
                  <span>{formatInstitutionalDate(leadArticle.publishedAt || leadArticle.createdAt)}</span>
                </div>

                {secondaryDispatches.length > 0 && (
                  <div className="mt-5 border-t border-[#101A2C]/15 pt-4 space-y-3">
                    <p className="font-label-meta text-[10px] font-semibold tracking-[0.2em] text-[#747D89] uppercase">
                      Additional Briefings
                    </p>
                    {secondaryDispatches.map((item) => (
                      <Link
                        key={item.id}
                        href={`/research/${item.slug}`}
                        className="block border-l-2 border-[#B69A62]/60 pl-3 hover:border-[#101A2C]"
                      >
                        <p className="font-serif-display text-sm font-semibold text-[#101A2C] hover:text-[#B69A62]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#747D89]">
                          {item.categoryName} · {item.authorName}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="border-t-2 border-[#101A2C] bg-white p-6 border-x border-b border-x-[#E4DFD4] border-b-[#E4DFD4]">
                <p className="font-label-meta text-[10px] font-semibold tracking-[0.2em] text-[#B69A62] uppercase">
                  Inaugural Dispatch · Vol. I
                </p>
                <h2 className="font-serif-display mt-2 text-2xl font-bold text-[#101A2C]">
                  Coming Soon
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A515B]">
                  The Thuggee and Dacoity Department is preparing its inaugural series of independent research papers, geopolitical briefings, and strategic assessments.
                </p>
                <div className="mt-5 border-t border-[#ECE7DC] pt-4 flex flex-wrap gap-4 text-xs font-semibold">
                  <Link href="/newsletter" className="text-[#101A2C] underline decoration-[#B69A62] underline-offset-4 hover:text-[#B69A62]">
                    Request Release Notice →
                  </Link>
                  <Link href="/about" className="text-[#747D89] hover:text-[#101A2C]">
                    Read Institutional Charter
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
