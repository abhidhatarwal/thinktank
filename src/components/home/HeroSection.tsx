/* eslint-disable @next/next/no-img-element */
import React from "react";
import Link from "next/link";
import type { Article } from "@/lib/types";

interface HeroSectionProps {
  title: string;
  tagline: string;
  statement?: string;
  leadArticle?: Article | null;
  secondaryDispatches?: Article[];
}

export function HeroSection({
  title,
  tagline,
}: HeroSectionProps) {
  return (
    <section className="border-b-2 border-[#2C1E12] bg-[#EDE7DB] px-4 py-5 sm:px-6 sm:py-6">
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <img
            src="/tdd-mark.png"
            alt="Thuggee and Dacoity Department Emblem"
            width={84}
            height={63}
            className="h-14 w-auto shrink-0 object-contain sm:h-16"
          />

          <div className="min-w-0">
            <h1 className="text-lg font-bold leading-snug tracking-[0.06em] text-[#111111] uppercase sm:text-2xl lg:text-[26px]">
              {title}
            </h1>
            <p className="mt-0.5 text-sm italic text-[#2C1E12] sm:text-base">
              {tagline}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5 text-xs">
          <Link
            href="/research"
            className="border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 font-bold tracking-wider text-[#EDE7DB] uppercase hover:bg-[#111111]"
          >
            Explore Research
          </Link>
          <Link
            href="/about"
            className="border border-[#2C1E12] bg-transparent px-4 py-2 font-bold tracking-wider text-[#111111] uppercase hover:bg-[#E4DDD0]"
          >
            Discover TDD
          </Link>
        </div>
      </div>
    </section>
  );
}
