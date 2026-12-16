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
    <section className="border-b-2 border-[#1C1915]/75 bg-[#FAF7EE]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left Archival Book Title-Page Frontispiece (inspired by 1858 Selections Title Page) */}
          <div className="min-w-0 lg:col-span-7 lg:border-r lg:border-[#C9BFA9] lg:pr-10">
            <div className="border-b border-[#1C1915]/30 pb-3 text-center sm:text-left">
              <p className="font-typewriter text-[10.5px] font-bold tracking-[0.22em] text-[#3D372F] uppercase">
                Selections from the Records &amp; Strategic Archives
              </p>
              <p className="font-typewriter mt-1 text-[10px] tracking-[0.18em] text-[#8E7342] uppercase">
                No. I. — New Series · Public Reading Library
              </p>
            </div>

            <h1 className="font-serif-display mt-7 text-3xl font-semibold tracking-[0.06em] text-[#101A2C] uppercase sm:text-5xl lg:text-[3.15rem] lg:leading-[1.08]">
              {title}
            </h1>

            <div className="my-5 flex max-w-[16rem] items-center gap-3 text-xs text-[#6C655B]">
              <span className="h-px flex-1 bg-[#1C1915]/40" />
              <span aria-hidden="true">❖</span>
              <span className="h-px flex-1 bg-[#1C1915]/40" />
            </div>

            <p className="font-serif-display text-2xl italic text-[#8E7342] sm:text-[1.75rem]">
              {tagline}
            </p>

            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#24201B] sm:text-[1.22rem]">
              {statement}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/research"
                className="font-typewriter inline-flex items-center gap-2 bg-[#101A2C] px-6 py-3 text-xs font-bold tracking-[0.14em] text-[#FAF7EE] uppercase hover:bg-[#1D2D49] transition-colors"
              >
                Explore Research
                <ArrowRight className="h-3.5 w-3.5 text-[#B69A62]" />
              </Link>
              <Link
                href="/about"
                className="font-typewriter inline-flex items-center gap-2 border border-[#1C1915]/60 bg-[#FCFBF7] px-6 py-3 text-xs font-bold tracking-[0.14em] text-[#1C1915] uppercase hover:bg-[#EFE9DA] transition-colors"
              >
                Discover TDD
              </Link>
            </div>

            <p className="font-typewriter mt-7 border-t border-[#D8CEBA] pt-3 text-[10.5px] tracking-[0.14em] text-[#6C655B] uppercase">
              Printed &amp; Archived for Public Reference · Original Department Tradition (1830s)
            </p>
          </div>

          {/* Right Archival Correspondence Sheet (inspired by No. 8 OF 1854) */}
          <div className="min-w-0 lg:col-span-5">
            {leadArticle ? (
              <div className="border border-[#BFB39B] bg-[#FCFBF7] p-6 sm:p-7">
                <div className="text-center">
                  <p className="font-serif-display text-[11px] font-semibold tracking-[0.3em] text-[#1C1915] uppercase">
                    Thuggee and Dacoity.
                  </p>
                  <div className="mx-auto mt-2 w-28 border-t border-[#1C1915]/60" />
                  <p className="font-typewriter mt-2.5 text-[10.5px] font-bold tracking-[0.16em] text-[#6C655B] uppercase">
                    Folio No. 1 · {leadArticle.categoryName}
                  </p>
                </div>

                <div className="mt-4 space-y-1 border-y border-[#E2D9C6] py-3 text-xs text-[#2B2620]">
                  <p>
                    <span className="font-typewriter text-[11px] uppercase text-[#6C655B]">From </span>
                    <span className="font-semibold text-[#101A2C]">{leadArticle.authorName}</span>
                  </p>
                  <p>
                    <span className="font-typewriter text-[11px] uppercase text-[#6C655B]">To </span>
                    <span>The Public Reading Room &amp; Scholars</span>
                  </p>
                  <p className="text-right font-serif-display italic text-[#5B544B]">
                    Dated {formatInstitutionalDate(leadArticle.publishedAt || leadArticle.createdAt)} ·{" "}
                    {leadArticle.readingTimeMinutes} min read
                  </p>
                </div>

                <Link href={`/research/${leadArticle.slug}`} className="mt-4 block group">
                  <h2 className="font-serif-display text-2xl font-semibold leading-snug text-[#101A2C] group-hover:text-[#8E7342] transition-colors">
                    {leadArticle.title}
                  </h2>
                </Link>

                <p className="mt-2.5 text-[15px] leading-relaxed text-[#38332C]">
                  {leadArticle.abstract}
                </p>

                <div className="mt-4 text-right">
                  <Link
                    href={`/research/${leadArticle.slug}`}
                    className="font-typewriter inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#101A2C] uppercase underline decoration-[#8E7342] underline-offset-4 hover:text-[#8E7342]"
                  >
                    Read Full Folio →
                  </Link>
                </div>

                {secondaryDispatches.length > 0 && (
                  <div className="mt-5 border-t border-[#1C1915]/20 pt-4 space-y-3">
                    <p className="font-typewriter text-[10px] font-bold tracking-[0.18em] text-[#6C655B] uppercase">
                      Additional Dispatches on File
                    </p>
                    {secondaryDispatches.map((item) => (
                      <Link
                        key={item.id}
                        href={`/research/${item.slug}`}
                        className="block border-l-2 border-[#8E7342]/70 pl-3 hover:border-[#101A2C]"
                      >
                        <p className="font-serif-display text-[15px] font-semibold leading-snug text-[#101A2C] hover:text-[#8E7342]">
                          {item.title}
                        </p>
                        <p className="font-typewriter mt-0.5 text-[10.5px] text-[#6C655B]">
                          {item.categoryName} · {item.authorName}
                        </p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="border border-[#BFB39B] bg-[#FCFBF7] p-6 sm:p-7">
                <div className="text-center">
                  <p className="font-serif-display text-[11px] font-semibold tracking-[0.3em] text-[#1C1915] uppercase">
                    Thuggee and Dacoity.
                  </p>
                  <div className="mx-auto mt-2 w-28 border-t border-[#1C1915]/60" />
                  <p className="font-typewriter mt-2.5 text-[10.5px] font-bold tracking-[0.16em] text-[#8E7342] uppercase">
                    Folio No. 1 · Archive Reserved
                  </p>
                </div>
                <h2 className="font-serif-display mt-5 text-center text-2xl font-semibold italic text-[#101A2C]">
                  Coming Soon
                </h2>
                <p className="mt-3 text-center text-[15px] leading-relaxed text-[#3D372F]">
                  The Thuggee and Dacoity Department is preparing its inaugural volume of verified factual monographs, archival records, and analytical dispatches.
                </p>
                <div className="mt-6 border-t border-[#DFD7C4] pt-4 flex flex-wrap justify-center gap-4 text-xs">
                  <Link
                    href="/newsletter"
                    className="font-typewriter font-bold text-[#101A2C] underline decoration-[#8E7342] underline-offset-4 hover:text-[#8E7342]"
                  >
                    Request Release Notice →
                  </Link>
                  <Link href="/about" className="font-typewriter text-[#6C655B] hover:text-[#101A2C]">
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
