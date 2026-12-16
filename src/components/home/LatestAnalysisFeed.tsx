"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Article, ArticleCategory } from "@/lib/types";
import { formatInstitutionalDate } from "@/lib/utils";
import { ComingSoonNotice } from "../ui/ComingSoonNotice";

interface LatestAnalysisFeedProps {
  initialArticles: Article[];
  totalCount: number;
  categories: ArticleCategory[];
}

export function LatestAnalysisFeed({ initialArticles, totalCount, categories }: LatestAnalysisFeedProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  const [articles, setArticles] = useState<Article[]>(initialArticles);
  const [total, setTotal] = useState<number>(totalCount);
  const [loading, setLoading] = useState(false);

  const fetchFiltered = async (slug: string, offset = 0, append = false) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "6", offset: String(offset) });
      if (slug !== "all") params.set("category", slug);
      const res = await fetch(`/api/articles?${params.toString()}`);
      if (!res.ok) return;
      const data = (await res.json()) as { items: Article[]; total: number };
      setArticles((prev) => (append ? [...prev, ...data.items] : data.items));
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCategory = (slug: string) => {
    setSelectedSlug(slug);
    void fetchFiltered(slug, 0, false);
  };

  const handleLoadMore = () => {
    void fetchFiltered(selectedSlug, articles.length, true);
  };

  return (
    <div>
      {/* Library Catalogue Filter Ledger */}
      <div className="flex flex-wrap gap-x-5 gap-y-2 border-b border-[#1C1915]/25 pb-3">
        <button
          type="button"
          onClick={() => handleSelectCategory("all")}
          className={`font-typewriter pb-1 text-xs tracking-wide transition-colors border-b-2 ${
            selectedSlug === "all"
              ? "border-[#101A2C] font-bold text-[#101A2C]"
              : "border-transparent text-[#6C655B] hover:text-[#101A2C]"
          }`}
        >
          All Records
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelectCategory(cat.slug)}
            className={`font-typewriter pb-1 text-xs tracking-wide transition-colors border-b-2 ${
              selectedSlug === cat.slug
                ? "border-[#101A2C] font-bold text-[#101A2C]"
                : "border-transparent text-[#6C655B] hover:text-[#101A2C]"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Archival Bibliography Rows */}
      <div className="mt-3 divide-y divide-[#DDD5C3]">
        {articles.length === 0 ? (
          <div className="py-6">
            <ComingSoonNotice
              section="Editorial Dispatches"
              heading="Coming Soon"
              description="New factual monographs and archival dispatches in this subject division are forthcoming."
              showSubscribeCta={false}
            />
          </div>
        ) : (
          articles.map((article, idx) => (
            <article key={article.id} className="grid gap-3 py-6 sm:grid-cols-12 sm:items-start">
              <div className="font-typewriter sm:col-span-3 space-y-1 text-[11px] text-[#6C655B]">
                <span className="inline-block font-bold tracking-[0.12em] text-[#8E7342] uppercase">
                  Record No. {String(idx + 1).padStart(2, "0")}
                </span>
                <p className="font-bold text-[#1C1915]">{article.categoryName}</p>
                <p>{formatInstitutionalDate(article.publishedAt || article.createdAt)}</p>
                <p>{article.readingTimeMinutes} min reading</p>
              </div>
              <div className="min-w-0 sm:col-span-9">
                <Link href={`/research/${article.slug}`} className="group block">
                  <h3 className="font-serif-display text-xl font-semibold leading-snug text-[#101A2C] group-hover:text-[#8E7342] transition-colors sm:text-[1.35rem]">
                    {article.title}
                  </h3>
                </Link>
                <p className="mt-2 text-base leading-relaxed text-[#38332C]">
                  {article.abstract}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-serif-display italic text-[#4A433A]">
                    Compiled by {article.authorName}
                  </span>
                  <Link
                    href={`/research/${article.slug}`}
                    className="font-typewriter inline-flex items-center gap-1 font-bold text-[#101A2C] underline decoration-[#8E7342] underline-offset-4 hover:text-[#8E7342]"
                  >
                    Read Record
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {articles.length < total && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            disabled={loading}
            onClick={handleLoadMore}
            className="font-typewriter border border-[#1C1915] bg-[#FCFBF7] px-6 py-2.5 text-xs font-bold tracking-[0.14em] text-[#1C1915] uppercase hover:bg-[#101A2C] hover:text-[#FAF7EE] disabled:opacity-50 transition-colors"
          >
            {loading ? "Loading..." : `Load More (${total - articles.length} remaining)`}
          </button>
        </div>
      )}
    </div>
  );
}
