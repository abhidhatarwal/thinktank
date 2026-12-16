import React from "react";
import type { Metadata } from "next";
import { SearchClient } from "@/components/search/SearchClient";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
import { globalSearch } from "@/lib/services/repository";

export const metadata: Metadata = {
  title: "Search TDD Archive",
  description: "Full-text search across TDD articles, research papers, country profiles, contributors, topics, and events.",
};

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const initialResults = await globalSearch({ query: q, sort: "relevance" });

  return (
    <div className="bg-[#FCFBF7] text-[#1C1915]">
      <EditorialPageHeader
        kicker="Institutional Index"
        title="Search TDD Research"
      />

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <SearchClient initialQuery={q} initialResults={initialResults} />
      </section>
    </div>
  );
}
