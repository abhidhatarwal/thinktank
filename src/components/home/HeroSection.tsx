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
    <section className="border-b-2 border-[#2C1E12] bg-[#ECE2CC] px-4 py-10 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl text-center">
        <img
          src="/tdd-mark.png"
          alt="Thuggee and Dacoity Department Emblem"
          width={88}
          height={68}
          className="mx-auto mb-4 h-[68px] w-[88px] border border-[#2C1E12]/70 object-cover"
        />

        <h1 className="text-2xl font-bold tracking-[0.06em] text-[#111111] uppercase sm:text-4xl">
          {title}
        </h1>

        <p className="mt-2.5 text-base italic text-[#2C1E12] sm:text-lg">
          {tagline}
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
