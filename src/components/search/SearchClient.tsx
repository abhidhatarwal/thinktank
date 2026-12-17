"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { SearchResultItem } from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

const KINDS = ["all", "Article", "Publication", "Contributor", "Country Profile", "Research Area", "Event"];

export function SearchClient({
  initialQuery,
  initialResults,
}: {
  initialQuery: string;
  initialResults: SearchResultItem[];
}) {
  const [query, setQuery] = useState(initialQuery);
  const [kind, setKind] = useState("all");
  const [author, setAuthor] = useState("");
  const [sort, setSort] = useState<"relevance" | "date">("relevance");
  const [results, setResults] = useState<SearchResultItem[]>(initialResults);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("tdd_recent_searches");
      if (saved) setRecentSearches(JSON.parse(saved) as string[]);
    } catch {
      // ignore
    }
  }, []);

  const runSearch = async (qValue: string, kValue = kind, aValue = author, sValue = sort) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (qValue.trim()) params.set("q", qValue.trim());
      if (kValue !== "all") params.set("kind", kValue);
      if (aValue.trim()) params.set("author", aValue.trim());
      params.set("sort", sValue);

      const res = await fetch(`/api/search?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as { results: SearchResultItem[] };
        setResults(data.results);
      }

      if (qValue.trim().length >= 2) {
        setRecentSearches((prev) => {
          const next = [qValue.trim(), ...prev.filter((x) => x !== qValue.trim())].slice(0, 5);
          try {
            window.localStorage.setItem("tdd_recent_searches", JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runSearch(query);
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="border border-[#8A7359] bg-[#EDE7DB] p-6 space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#3B2E22]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles, publications, countries, topics, contributors, events..."
              className="w-full border border-[#4A3522] bg-[#E4DDD0] py-2.5 pl-10 pr-4 text-sm focus:border-[#2C1E12] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-[#2C1E12] px-6 py-2.5 text-xs font-semibold tracking-widest text-white uppercase hover:bg-[#111111]"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="s-kind" className="block text-[11px] font-semibold uppercase text-[#2C1E12]">
              Content Type
            </label>
            <select
              id="s-kind"
              value={kind}
              onChange={(e) => {
                setKind(e.target.value);
                void runSearch(query, e.target.value, author, sort);
              }}
              className="mt-1 w-full border border-[#4A3522] bg-[#E4DDD0] px-3 py-2 text-xs"
            >
              {KINDS.map((k) => (
                <option key={k} value={k}>{k === "all" ? "All Record Types" : k}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="s-author" className="block text-[11px] font-semibold uppercase text-[#2C1E12]">
              Author Filter
            </label>
            <input
              id="s-author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Filter by author..."
              className="mt-1 w-full border border-[#4A3522] bg-[#E4DDD0] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label htmlFor="s-sort" className="block text-[11px] font-semibold uppercase text-[#2C1E12]">
              Sort Order
            </label>
            <select
              id="s-sort"
              value={sort}
              onChange={(e) => {
                const s = e.target.value as "relevance" | "date";
                setSort(s);
                void runSearch(query, kind, author, s);
              }}
              className="mt-1 w-full border border-[#4A3522] bg-[#E4DDD0] px-3 py-2 text-xs"
            >
              <option value="relevance">Relevance</option>
              <option value="date">Most Recent</option>
            </select>
          </div>
        </div>

        {recentSearches.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#3B2E22]">Recent:</span>
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setQuery(term);
                  void runSearch(term);
                }}
                className="border border-[#8A7359] bg-[#E4DDD0] px-2.5 py-0.5 text-[#2C1E12] hover:border-[#4A3522]"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </form>

      <div className="mt-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#3B2E22]">
          {results.length} matching records
        </p>
        <div className="mt-4 divide-y divide-[#8A7359]">
          {results.map((r) => (
            <article key={`${r.kind}-${r.id}`} className="py-5">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="bg-[#2C1E12] px-2 py-0.5 font-semibold text-white uppercase">
                  {r.kind}
                </span>
                {r.category && <span className="text-[#4A3522] font-semibold uppercase">{r.category}</span>}
                {r.date && <span className="text-[#3B2E22]">· {formatInstitutionalDate(r.date)}</span>}
              </div>
              <Link href={r.href} className="mt-1.5 block">
                <h2 className="font-serif-display text-xl font-bold text-[#2C1E12] hover:text-[#4A3522]">
                  {r.title}
                </h2>
              </Link>
              <p className="mt-1.5 text-sm text-[#3B2E22]">{r.subtitle}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
