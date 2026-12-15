import React from "react";
import type { Metadata } from "next";
import { PublicationLibraryClient } from "@/components/publications/PublicationLibraryClient";
import { listPublicationCategories, listPublicPublications, listResearchAreas } from "@/lib/services/repository";

export const metadata: Metadata = {
  title: "Publication Library",
  description: "Repository of TDD Research Papers, Policy Briefs, White Papers, Working Papers, and Special Reports.",
};

export const dynamic = "force-dynamic";

export default async function PublicationsPage() {
  const [publications, categories, areas] = await Promise.all([
    listPublicPublications(),
    listPublicationCategories(),
    listResearchAreas(),
  ]);

  return (
    <div className="bg-white">
      <section className="bg-[#101A2C] py-14 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="font-label-meta text-xs font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
            Institutional Repository
          </p>
          <h1 className="font-serif-display mt-2 text-4xl font-bold">Publication Library</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#E7E2D8]">
            Browse research papers, policy briefs, white papers, working papers, special reports, and strategic assessments with full bibliographic citations.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <PublicationLibraryClient
          initialPublications={publications}
          categories={categories}
          researchAreas={areas}
        />
      </section>
    </div>
  );
}
