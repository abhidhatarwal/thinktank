"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Download, FileText } from "lucide-react";
import type { Publication, PublicationCategory, ResearchArea } from "@/lib/types";
import { ComingSoonNotice } from "../ui/ComingSoonNotice";

interface Props {
  initialPublications: Publication[];
  categories: PublicationCategory[];
  researchAreas: ResearchArea[];
}

export function PublicationLibraryClient({ initialPublications, categories, researchAreas }: Props) {
  const [categorySlug, setCategorySlug] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [subjectId, setSubjectId] = useState("all");
  const [authorQuery, setAuthorQuery] = useState("");

  const years = useMemo(() => {
    const set = new Set(initialPublications.map((p) => p.publicationYear));
    return Array.from(set).sort((a, b) => b - a);
  }, [initialPublications]);

  const filtered = useMemo(() => {
    return initialPublications.filter((p) => {
      if (categorySlug !== "all" && p.categorySlug !== categorySlug) return false;
      if (yearFilter !== "all" && String(p.publicationYear) !== yearFilter) return false;
      if (subjectId !== "all" && p.researchAreaId !== subjectId) return false;
      if (authorQuery.trim() && !p.authorName.toLowerCase().includes(authorQuery.trim().toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [initialPublications, categorySlug, yearFilter, subjectId, authorQuery]);

  return (
    <div>
      {/* Filter Toolbar */}
      <div className="grid gap-3 border border-[#4A3522] bg-[#E4DDD0] p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="pub-cat" className="block text-[11px] font-bold tracking-wider text-[#111111] uppercase">
            Category
          </label>
          <select
            id="pub-cat"
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="mt-1.5 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs text-[#111111]"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pub-subject" className="block text-[11px] font-bold tracking-wider text-[#111111] uppercase">
            Research Subject
          </label>
          <select
            id="pub-subject"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="mt-1.5 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs text-[#111111]"
          >
            <option value="all">All Subjects</option>
            {researchAreas.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pub-year" className="block text-[11px] font-bold tracking-wider text-[#111111] uppercase">
            Year
          </label>
          <select
            id="pub-year"
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="mt-1.5 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs text-[#111111]"
          >
            <option value="all">All Years</option>
            {years.map((y) => (
              <option key={y} value={String(y)}>{y}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="pub-author" className="block text-[11px] font-bold tracking-wider text-[#111111] uppercase">
            Author
          </label>
          <input
            id="pub-author"
            type="text"
            value={authorQuery}
            onChange={(e) => setAuthorQuery(e.target.value)}
            placeholder="Filter by author..."
            className="mt-1.5 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs text-[#111111]"
          />
        </div>
      </div>

      {/* Results */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {initialPublications.length === 0 ? (
          <div className="md:col-span-2">
            <ComingSoonNotice
              section="Institutional Publications"
              heading="Coming Soon"
              description="Our inaugural monographs, research papers, and policy briefs are currently undergoing editorial review."
            />
          </div>
        ) : filtered.length === 0 ? (
          <p className="col-span-2 py-8 text-sm text-[#3B2E22]">
            No publications matched your selected filters.
          </p>
        ) : (
          filtered.map((pub) => (
            <article key={pub.id} className="flex flex-col justify-between border border-[#8A7359] bg-[#E4DDD0] p-6">
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-label-meta font-semibold tracking-wider text-[#4A3522] uppercase">
                    {pub.categoryName}
                  </span>
                  <span className="text-[#3B2E22]">
                    {pub.publicationYear} {pub.pageCount ? `· ${pub.pageCount} pp.` : ""}
                  </span>
                </div>
                <Link href={`/publications/${pub.slug}`} className="mt-2 block">
                  <h2 className="font-serif-display text-xl font-bold text-[#2C1E12] hover:text-[#4A3522]">
                    {pub.title}
                  </h2>
                </Link>
                {pub.subtitle && <p className="mt-1 text-xs font-medium text-[#3B2E22]">{pub.subtitle}</p>}
                <p className="mt-3 text-sm leading-relaxed text-[#3B2E22]">{pub.abstract}</p>
              </div>

              <div className="mt-6 border-t border-[#8A7359] pt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                  <p className="font-semibold text-[#2C1E12]">{pub.authorName}</p>
                  <p className="text-[#3B2E22]">{pub.downloadCount} recorded downloads</p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/publications/${pub.slug}`}
                    className="inline-flex items-center gap-1 border border-[#8A7359] px-3 py-2 text-xs font-semibold text-[#2C1E12] hover:border-[#4A3522]"
                  >
                    <FileText className="h-3.5 w-3.5" /> Record
                  </Link>
                  <a
                    href={`/api/publications/${pub.id}/download`}
                    className="inline-flex items-center gap-1 bg-[#2C1E12] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#111111]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#4A3522]" /> Download PDF
                  </a>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
