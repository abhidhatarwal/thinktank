"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";

interface HeroSectionProps {
  title: string;
  tagline: string;
  statement: string;
}

export function HeroSection({ title, tagline, statement }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-[#101A2C] text-white border-b-2 border-[#B69A62]">
      {/* Subtle cartographic meridian and coordinate SVG network */}
      <div className="pointer-events-none absolute inset-0 opacity-30" aria-hidden="true">
        <svg viewBox="0 0 1440 620" className="h-full w-full object-cover" fill="none">
          <g stroke="#747D89" strokeOpacity="0.28" strokeWidth="1">
            <line x1="0" y1="140" x2="1440" y2="140" />
            <line x1="0" y1="310" x2="1440" y2="310" />
            <line x1="0" y1="480" x2="1440" y2="480" />
            <line x1="240" y1="0" x2="240" y2="620" />
            <line x1="600" y1="0" x2="600" y2="620" />
            <line x1="960" y1="0" x2="960" y2="620" />
            <line x1="1260" y1="0" x2="1260" y2="620" />
          </g>

          <motion.path
            d="M120 430 Q 480 210 860 320 T 1340 170"
            stroke="#B69A62"
            strokeWidth="1.4"
            strokeOpacity="0.65"
            initial={{ opacity: 0.15 }}
            animate={{ opacity: 0.7 }}
            transition={{ duration: 1.8, ease: "easeOut" }}
          />
          <motion.path
            d="M220 510 Q 620 390 980 240 T 1400 330"
            stroke="#F4F0E7"
            strokeWidth="1"
            strokeOpacity="0.35"
            strokeDasharray="5 6"
            initial={{ opacity: 0.1 }}
            animate={{ opacity: 0.45 }}
            transition={{ duration: 2.2, ease: "easeOut" }}
          />
          <circle cx="1060" cy="270" r="160" stroke="#B69A62" strokeOpacity="0.25" strokeWidth="1.2" />
          <ellipse cx="1060" cy="270" rx="80" ry="160" stroke="#F4F0E7" strokeOpacity="0.18" strokeWidth="1" />
          <circle cx="860" cy="320" r="4" fill="#B69A62" />
          <circle cx="1060" cy="270" r="5" fill="#B69A62" />
          <circle cx="1260" cy="212" r="3.5" fill="#F4F0E7" />
        </svg>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 border border-[#B69A62]/50 bg-[#17191D]/60 px-3 py-1 text-[11px] font-medium tracking-[0.22em] text-[#B69A62] uppercase">
            <Compass className="h-3.5 w-3.5" />
            Independent Research &amp; Strategic Analysis
          </div>

          <h1 className="font-serif-display mt-6 text-3xl font-bold tracking-wide text-white uppercase sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
            {title}
          </h1>

          <p className="font-serif-display mt-4 text-2xl italic text-[#B69A62] sm:text-3xl">
            {tagline}
          </p>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#E7E2D8] sm:text-lg">
            {statement}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/research"
              className="inline-flex items-center gap-2 bg-[#B69A62] px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#101A2C] uppercase hover:bg-[#C9AE77] transition-colors"
            >
              Explore Research
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 border border-[#F4F0E7]/45 px-6 py-3.5 text-xs font-semibold tracking-[0.16em] text-white uppercase hover:border-[#B69A62] hover:text-[#B69A62] transition-colors"
            >
              Discover TDD
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
