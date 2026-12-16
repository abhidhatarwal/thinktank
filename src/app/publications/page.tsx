import React from "react";
import type { Metadata } from "next";
import { PublicationLibraryClient } from "@/components/publications/PublicationLibraryClient";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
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
    <div className="bg-[#FCFBF7] text-[#1C1915]">
      <EditorialPageHeader
        kicker="Institutional Repository"
        title="Publication Library"
        description="Browse research papers, policy briefs, white papers, working papers, special reports, and strategic assessments with full bibliographic citations."
      />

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
