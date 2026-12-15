"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { canApproveOrPublishArticle } from "@/lib/rbac";
import type { Article, ArticleStatus, EditorialReview, RoleSlug } from "@/lib/types";
import { formatInstitutionalDate } from "@/lib/utils";

export function EditorialReviewClient({
  articles,
  reviews,
  userRole,
}: {
  articles: Article[];
  reviews: EditorialReview[];
  userRole: RoleSlug;
}) {
  const router = useRouter();
  const isEditorPlus = canApproveOrPublishArticle(userRole);
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);

  const act = async (articleId: string, toStatus: ArticleStatus) => {
    setMsg(null);
    const notes = notesMap[articleId] || `Editorial transition to ${toStatus}`;
    const res = await fetch(`/api/articles/${articleId}/workflow`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toStatus, notes }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Workflow action denied.");
      return;
    }
    setMsg(`Updated article status to ${toStatus.replace(/_/g, " ")}.`);
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#DFD8CA] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#101A2C]">Editorial Review Queue</h1>
        <p className="text-xs text-[#747D89]">
          Structured 8-stage editorial workflow with role-based permissions and immutable review log.
        </p>
      </div>

      {msg && (
        <div className="border border-[#B69A62] bg-[#F4F0E7] p-3 text-xs text-[#101A2C]">{msg}</div>
      )}

      <div className="space-y-4">
        {articles.map((a) => (
          <div key={a.id} className="border border-[#DFD8CA] bg-white p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif-display text-lg font-bold text-[#101A2C]">{a.title}</h2>
                <p className="text-xs text-[#747D89]">{a.authorName} · {a.categoryName}</p>
              </div>
              <span className="border border-[#B69A62] bg-[#FAF8F3] px-2.5 py-1 text-[11px] font-semibold uppercase">
                {a.status.replace(/_/g, " ")}
              </span>
            </div>

            <input
              type="text"
              placeholder="Enter editorial review notes..."
              value={notesMap[a.id] || ""}
              onChange={(e) => setNotesMap((prev) => ({ ...prev, [a.id]: e.target.value }))}
              className="w-full border border-[#C9C1B2] px-3 py-2 text-xs"
            />

            <div className="flex flex-wrap gap-2 text-xs">
              {(a.status === "draft" || a.status === "revision_required") && (
                <button
                  type="button"
                  onClick={() => act(a.id, "submitted_for_review")}
                  className="border border-[#101A2C] px-3 py-1.5 font-semibold text-[#101A2C]"
                >
                  Submit for Review
                </button>
              )}
              {isEditorPlus && (
                <>
                  <button type="button" onClick={() => act(a.id, "under_editorial_review")} className="border border-[#D8D1C5] px-3 py-1.5">
                    Mark Under Review
                  </button>
                  <button type="button" onClick={() => act(a.id, "revision_required")} className="border border-amber-400 bg-amber-50 px-3 py-1.5 text-amber-900">
                    Request Revision
                  </button>
                  <button type="button" onClick={() => act(a.id, "approved")} className="border border-emerald-500 bg-emerald-50 px-3 py-1.5 text-emerald-900">
                    Approve
                  </button>
                  <button type="button" onClick={() => act(a.id, "published")} className="bg-[#101A2C] px-3 py-1.5 font-semibold text-white">
                    Publish
                  </button>
                  <button type="button" onClick={() => act(a.id, "archived")} className="border border-[#D8D1C5] px-3 py-1.5 text-[#747D89]">
                    Archive
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <section className="border border-[#DFD8CA] bg-white p-6">
        <h2 className="font-serif-display text-xl font-bold text-[#101A2C]">Editorial Activity Log</h2>
        <div className="mt-4 divide-y divide-[#ECE7DC] text-xs">
          {reviews.map((r) => (
            <div key={r.id} className="py-3 flex flex-wrap justify-between gap-2">
              <div>
                <p className="font-semibold text-[#101A2C]">
                  {r.articleTitle || r.articleId}: {r.fromStatus} → {r.toStatus}
                </p>
                <p className="text-[#4A515B]">{r.notes}</p>
              </div>
              <span className="text-[#747D89]">
                {r.reviewerName} · {formatInstitutionalDate(r.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
