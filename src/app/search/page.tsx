import React from "react";
import type { Metadata } from "next";
import { SearchClient } from "@/components/search/SearchClient";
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
    <div className="bg-white">
      <section className="bg-[#101A2C] py-12 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="font-label-meta text-xs font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
            Institutional Index
          </p>
          <h1 className="font-serif-display mt-2 text-3xl font-bold sm:text-4xl">Search TDD Research</h1>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <SearchClient initialQuery={q} initialResults={initialResults} />
      </section>
    </div>
  );
}
