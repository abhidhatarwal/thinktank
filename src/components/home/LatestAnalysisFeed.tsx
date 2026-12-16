"use client";

import React, { useState } from "react";
import Link from "next/link";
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
      {/* Plain typewriter subject tabs */}
      <div className="flex flex-wrap gap-x-4 gap-y-2 border-b border-[#4A3522]/40 pb-2.5 text-xs">
        <button
          type="button"
          onClick={() => handleSelectCategory("all")}
          className={`pb-0.5 transition-colors ${
            selectedSlug === "all"
              ? "border-b-2 border-[#111111] font-bold text-[#111111]"
              : "text-[#4A3522] hover:text-[#111111]"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleSelectCategory(cat.slug)}
            className={`pb-0.5 transition-colors ${
              selectedSlug === cat.slug
                ? "border-b-2 border-[#111111] font-bold text-[#111111]"
                : "text-[#4A3522] hover:text-[#111111]"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Archival catalogue entries */}
      <div className="divide-y divide-[#4A3522]/30">
        {articles.length === 0 ? (
          <div className="py-5">
            <ComingSoonNotice
              section="Editorial Dispatches"
              heading="Coming Soon"
              description="Factual records and analytical papers in this subject index are forthcoming."
              showSubscribeCta={false}
            />
          </div>
        ) : (
          articles.map((article, idx) => (
            <article key={article.id} className="grid gap-2 py-4 sm:grid-cols-12 sm:items-start">
              <div className="sm:col-span-3 text-[11px] text-[#4A3522]">
                <span className="font-bold text-[#111111]">
                  [{String(idx + 1).padStart(2, "0")}] {article.categoryName}
                </span>
                <p className="mt-0.5">{formatInstitutionalDate(article.publishedAt || article.createdAt)}</p>
              </div>
              <div className="min-w-0 sm:col-span-9">
                <Link href={`/research/${article.slug}`} className="group block">
                  <h3 className="text-base font-bold text-[#111111] group-hover:underline">
                    {article.title}
                  </h3>
                </Link>
                <p className="mt-1 text-xs leading-relaxed text-[#2C1E12]">
                  {article.abstract}
                </p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4A3522]">
                  <span>{article.authorName} · {article.readingTimeMinutes} min</span>
                  <Link
                    href={`/research/${article.slug}`}
                    className="font-bold text-[#111111] underline underline-offset-4 hover:text-[#4A3522]"
                  >
                    Read Record →
                  </Link>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {articles.length < total && (
        <div className="mt-5 text-center">
          <button
            type="button"
            disabled={loading}
            onClick={handleLoadMore}
            className="border border-[#2C1E12] bg-[#ECE2CC] px-5 py-2 text-xs font-bold tracking-wider text-[#111111] uppercase hover:bg-[#2C1E12] hover:text-[#F6F1E3] disabled:opacity-50"
          >
            {loading ? "Loading..." : `Load More (${total - articles.length} remaining)`}
          </button>
        </div>
      )}
    </div>
  );
}
