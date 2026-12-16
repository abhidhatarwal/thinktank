import React from "react";
import Link from "next/link";
import type { Article } from "@/lib/types";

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
}: HeroSectionProps) {
  return (
    <section className="border-b-2 border-[#2C1E12] bg-[#ECE2CC] px-4 py-10 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl text-center">
        <p className="text-[11px] font-bold tracking-[0.22em] text-[#4A3522] uppercase">
          ARCHIVE INDEX · NO. I — RESEARCH LIBRARY
        </p>

        <div className="mx-auto my-3 w-36 border-t border-[#2C1E12]" />

        <h1 className="text-2xl font-bold tracking-[0.06em] text-[#111111] uppercase sm:text-4xl">
          {title}
        </h1>

        <p className="mt-2 text-base italic text-[#2C1E12] sm:text-lg">
          {tagline}
        </p>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#111111]">
          {statement}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs">
          <Link
            href="/research"
            className="border border-[#2C1E12] bg-[#2C1E12] px-5 py-2.5 font-bold tracking-wider text-[#F6F1E3] uppercase hover:bg-[#111111]"
          >
            Explore Research
          </Link>
          <Link
            href="/about"
            className="border border-[#2C1E12] bg-[#F6F1E3] px-5 py-2.5 font-bold tracking-wider text-[#111111] uppercase hover:bg-[#E5D9BF]"
          >
            Discover TDD
          </Link>
        </div>
      </div>
    </section>
  );
}
