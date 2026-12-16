import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { BookOpen, CheckCircle2, Compass, Eye, Scale, ShieldCheck } from "lucide-react";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";

export const metadata: Metadata = {
  title: "About TDD",
  description: "Identity, vision, mission, principles, methodology, and institutional independence of the Thuggee and Dacoity Department (TDD).",
};

const PRINCIPLES = [
  "Intellectual independence",
  "Research integrity",
  "Evidence-based analysis",
  "Transparency",
  "Analytical objectivity",
  "Academic rigour",
  "Responsible publication",
  "Open inquiry",
];

export default function AboutPage() {
  return (
    <div className="bg-[#F6F1E3] text-[#111111]">
      <EditorialPageHeader
        kicker="About the Institution"
        title="Thuggee and Dacoity Department"
        description="Insight Unveiled. — An independent intellectual institution dedicated to archival inquiry, critical thinking, geopolitical analysis, strategic affairs, security studies, economics, technology, history, and global affairs."
      />

      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-14">
        {/* Our Identity */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-typewriter text-[10.5px] font-bold tracking-[0.18em] text-[#4A3522] uppercase">
              Section I
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-semibold text-[#2C1E12]">Our Identity</h2>
          </div>
          <div className="lg:col-span-8 space-y-4 text-lg leading-relaxed text-[#24201B]">
            <p>
              The Thuggee and Dacoity Department (TDD) operates as an independent research and strategic analysis think tank. Inspired by the analytical tradition of uncovering complex patterns obscured beneath surface narratives, TDD examines the structural forces, institutional arrangements, and strategic incentives shaping international affairs.
            </p>
            <p>
              We do not publish breaking news cycles or partisan commentary. Our work bridges academic rigour and policy relevance for researchers, public-interest institutions, and informed citizens worldwide.
            </p>
          </div>
        </div>

        {/* Vision & Mission */}
        <div className="grid gap-6 border-y border-[#8A7359] py-10 md:grid-cols-2">
          <div className="border border-[#8A7359] bg-[#ECE2CC] p-7">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-widest text-[#4A3522] uppercase">
              <Eye className="h-4 w-4" /> Our Vision
            </div>
            <p className="font-serif-display mt-3 text-xl font-semibold leading-snug text-[#2C1E12]">
              &ldquo;To develop an informed understanding of the forces shaping societies, states and the international order.&rdquo;
            </p>
          </div>
          <div className="border border-[#8A7359] bg-[#2C1E12] p-7 text-white">
            <div className="flex items-center gap-2 text-xs font-bold tracking-widest text-[#CFC0A3] uppercase">
              <Compass className="h-4 w-4" /> Our Mission
            </div>
            <p className="font-serif-display mt-3 text-xl font-semibold leading-snug text-[#ECE2CC]">
              &ldquo;To produce independent research, challenge conventional assumptions and make complex global developments understandable through evidence-based analysis.&rdquo;
            </p>
          </div>
        </div>

        {/* Our Principles */}
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12]">Our Principles</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#3B2E22]">
              Eight foundational commitments governing every manuscript, dataset, and briefing published by TDD.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
            {PRINCIPLES.map((principle) => (
              <div key={principle} className="flex items-center gap-3 border border-[#8A7359] bg-[#F6F1E3] px-4 py-3">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4A3522]" />
                <span className="text-sm font-medium text-[#2C1E12]">{principle}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Our Approach */}
        <div className="grid gap-8 border-t border-[#8A7359] pt-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12]">Our Approach</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            <div className="border border-[#8A7359] p-5">
              <BookOpen className="h-5 w-5 text-[#4A3522]" />
              <h3 className="font-serif-display mt-3 text-base font-bold text-[#2C1E12]">
                Evidence &amp; Corroboration
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#3B2E22]">
                Analysis draws strictly on lawful, publicly verifiable documentation, archival sources, and transparent empirical datasets—never unverified claims presented as fact.
              </p>
            </div>
            <div className="border border-[#8A7359] p-5">
              <Scale className="h-5 w-5 text-[#4A3522]" />
              <h3 className="font-serif-display mt-3 text-base font-bold text-[#2C1E12]">
                Structured Editorial Review
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#3B2E22]">
                Submissions undergo multi-stage editorial review separating corroborated evidence from analytical inference and explicitly documenting methodological limits.
              </p>
            </div>
          </div>
        </div>

        {/* Institutional Independence */}
        <div className="border-2 border-[#2C1E12] bg-[#ECE2CC] p-8">
          <div className="flex items-start gap-4">
            <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-[#2C1E12]" />
            <div>
              <h2 className="font-serif-display text-xl font-bold text-[#2C1E12]">
                Institutional Independence
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#111111]">
                The Thuggee and Dacoity Department (TDD) is an independent, non-governmental research institution. TDD does not represent any government, political party, intelligence agency, military organisation, or law-enforcement body. All research opinions remain strictly those of their respective authors and editorial programmes.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/editorial-policy" className="bg-[#2C1E12] px-4 py-2 text-xs font-semibold text-white uppercase tracking-wider">
                  Editorial Policy
                </Link>
                <Link href="/contact" className="border border-[#2C1E12] px-4 py-2 text-xs font-semibold text-[#2C1E12] uppercase tracking-wider">
                  Contact TDD
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
