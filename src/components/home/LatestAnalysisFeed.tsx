"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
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
      {/* Classic Editorial Index Tabs */}
      <div className="flex flex-wrap gap-x-4 gap-y-2 border-b border-[#101A2C]/20 pb-3">
        <button
          type="button"
          onClick={() => handleSelectCategory("all")}
          className={`pb-1.5 text-xs font-medium tracking-wide transition-colors border-b-2 ${
            selectedSlug === "all"
              ? "border-[#101A2C] font-semibold text-[#101A2C]"
              : "border-transparent text-[#747D89] hover:text-[#101A2C]"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelectCategory(cat.slug)}
            className={`pb-1.5 text-xs font-medium tracking-wide transition-colors border-b-2 ${
              selectedSlug === cat.slug
                ? "border-[#101A2C] font-semibold text-[#101A2C]"
                : "border-transparent text-[#747D89] hover:text-[#101A2C]"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Article Rows */}
      <div className="mt-4 divide-y divide-[#E5DFD3]">
        {articles.length === 0 ? (
          <div className="py-6">
            <ComingSoonNotice
              section="Editorial Dispatches"
              heading="Coming Soon"
              description="New research dispatches and analytical articles in this category are forthcoming."
              showSubscribeCta={false}
            />
          </div>
        ) : (
          articles.map((article) => (
            <article key={article.id} className="grid gap-3 py-6 sm:grid-cols-12 sm:items-start">
              <div className="sm:col-span-3">
                <span className="font-label-meta inline-block text-[10.5px] font-semibold tracking-[0.18em] text-[#B69A62] uppercase">
                  {article.categoryName}
                </span>
                <p className="mt-1 text-xs text-[#747D89]">
                  {formatInstitutionalDate(article.publishedAt || article.createdAt)}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#747D89]">
                  <Clock className="h-3 w-3" />
                  {article.readingTimeMinutes} min read
                </p>
              </div>
              <div className="min-w-0 sm:col-span-9">
                <Link href={`/research/${article.slug}`} className="group block">
                  <h3 className="font-serif-display text-xl font-bold leading-snug text-[#101A2C] group-hover:text-[#B69A62] transition-colors">
                    {article.title}
                  </h3>
                </Link>
                <p className="mt-2 text-sm leading-relaxed text-[#4A515B]">
                  {article.abstract}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#17191D]">{article.authorName}</span>
                  <Link
                    href={`/research/${article.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#101A2C] underline decoration-[#B69A62] underline-offset-4 hover:text-[#B69A62]"
                  >
                    Read Analysis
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
            className="border border-[#101A2C] bg-white px-6 py-2.5 text-xs font-semibold tracking-widest text-[#101A2C] uppercase hover:bg-[#101A2C] hover:text-white disabled:opacity-50 transition-colors"
          >
            {loading ? "Loading..." : `Load More (${total - articles.length} remaining)`}
          </button>
        </div>
      )}
    </div>
  );
}
