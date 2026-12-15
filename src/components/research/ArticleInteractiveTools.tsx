"use client";

import React, { useState } from "react";
import { Bookmark, Check, Copy, Printer, Share2 } from "lucide-react";

interface ArticleInteractiveToolsProps {
  articleId: string;
  articleTitle: string;
  authorName: string;
  year: number;
  initiallySaved: boolean;
  isSignedIn: boolean;
}

export function ArticleInteractiveTools({
  articleId,
  articleTitle,
  authorName,
  year,
  initiallySaved,
  isSignedIn,
}: ArticleInteractiveToolsProps) {
  const [saved, setSaved] = useState(initiallySaved);
  const [bookmarkMsg, setBookmarkMsg] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [citationFormat, setCitationFormat] = useState<"APA" | "Chicago" | "MLA">("APA");
  const [copiedCitation, setCopiedCitation] = useState(false);

  const cleanAuthor = authorName.replace(/\s*\[Demonstration Profile\]/gi, "").trim();
  const citationMap = {
    APA: `${cleanAuthor} (${year}). ${articleTitle}. Thuggee and Dacoity Department (TDD).`,
    Chicago: `${cleanAuthor}. "${articleTitle}." Thuggee and Dacoity Department (TDD), ${year}.`,
    MLA: `${cleanAuthor}. "${articleTitle}." Thuggee and Dacoity Department, ${year}.`,
  };

  const handleBookmark = async () => {
    setBookmarkMsg(null);
    if (!isSignedIn) {
      setBookmarkMsg("Sign in to bookmark articles to your reading list.");
      return;
    }
    const res = await fetch(`/api/articles/${articleId}/bookmark`, { method: "POST" });
    if (res.ok) {
      const data = (await res.json()) as { saved: boolean };
      setSaved(data.saved);
      setBookmarkMsg(data.saved ? "Saved to your reading list." : "Removed from saved articles.");
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(citationMap[citationFormat]);
      setCopiedCitation(true);
      setTimeout(() => setCopiedCitation(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="no-print space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleBookmark}
          className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
            saved
              ? "border-[#B69A62] bg-[#B69A62] text-[#101A2C]"
              : "border-[#D8D1C5] bg-white text-[#101A2C] hover:border-[#B69A62]"
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          {saved ? "Bookmarked" : "Bookmark"}
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 border border-[#D8D1C5] bg-white px-3 py-1.5 text-xs font-medium text-[#101A2C] hover:border-[#B69A62]"
        >
          {copiedLink ? <Check className="h-3.5 w-3.5 text-[#B69A62]" /> : <Share2 className="h-3.5 w-3.5" />}
          {copiedLink ? "Link Copied" : "Share"}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 border border-[#D8D1C5] bg-white px-3 py-1.5 text-xs font-medium text-[#101A2C] hover:border-[#B69A62]"
        >
          <Printer className="h-3.5 w-3.5" />
          Print
        </button>
      </div>

      {bookmarkMsg && <p className="text-xs text-[#747D89]">{bookmarkMsg}</p>}

      {/* Citation export box */}
      <div className="border border-[#E4DFD4] bg-[#FAF8F3] p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-label-meta text-[11px] font-semibold tracking-wider text-[#101A2C] uppercase">
            Cite This Analysis
          </span>
          <div className="flex gap-1">
            {(["APA", "Chicago", "MLA"] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setCitationFormat(fmt)}
                className={`px-2 py-0.5 text-[11px] font-medium border ${
                  citationFormat === fmt
                    ? "border-[#101A2C] bg-[#101A2C] text-white"
                    : "border-[#D8D1C5] bg-white text-[#17191D]"
                }`}
              >
                {fmt}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-[#4A515B]">{citationMap[citationFormat]}</p>
        <button
          type="button"
          onClick={handleCopyCitation}
          className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#101A2C] hover:text-[#B69A62]"
        >
          <Copy className="h-3 w-3" />
          {copiedCitation ? "Copied Citation" : `Copy ${citationFormat} Citation`}
        </button>
      </div>
    </div>
  );
}
