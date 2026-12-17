"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { Article, NewsletterCampaign, NewsletterSubscriber, Publication } from "@/lib/types";
import { formatInstitutionalDate } from "@/lib/utils";

export function NewsletterAdminClient({
  subscribers,
  campaigns,
  articles,
  publications,
}: {
  subscribers: NewsletterSubscriber[];
  campaigns: NewsletterCampaign[];
  articles: Article[];
  publications: Publication[];
}) {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [bodyMarkdown, setBodyMarkdown] = useState("");
  const [selectedArticleIds, setSelectedArticleIds] = useState<string[]>([]);
  const [selectedPublicationIds, setSelectedPublicationIds] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  const toggleId = (id: string, list: string[], setter: (v: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const createCampaign = async (action: "save_draft" | "send_now") => {
    setMsg(null);
    const res = await fetch("/api/newsletter/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject,
        previewText,
        bodyMarkdown,
        selectedArticleIds,
        selectedPublicationIds,
        action,
      }),
    });
    const data = (await res.json()) as { error?: string; campaign?: NewsletterCampaign };
    if (!res.ok) {
      setMsg(data.error || "Unable to create campaign.");
      return;
    }
    setMsg(
      action === "send_now"
        ? `Campaign processed (${data.campaign?.recipientCount ?? 0} active recipients).`
        : "Campaign saved as draft."
    );
    setSubject("");
    setPreviewText("");
    setBodyMarkdown("");
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#4A3522] pb-4">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#111111]">Newsletter Management</h1>
          <p className="text-xs text-[#4A3522]">
            {subscribers.filter((s) => s.status === "active").length} active ·{" "}
            {subscribers.filter((s) => s.status === "pending_verification").length} pending verification
          </p>
        </div>
        <a
          href="/api/newsletter/export"
          download="tdd-newsletter-subscribers.csv"
          className="bg-[#2C1E12] px-4 py-2 text-xs font-semibold text-[#EDE7DB] uppercase"
        >
          Export Subscribers CSV
        </a>
      </div>

      {/* Campaign Composer */}
      <div className="border border-[#4A3522] bg-[#E4DDD0] p-6 space-y-4">
        <h2 className="font-serif-display text-lg font-bold text-[#111111]">Compose Briefing Campaign</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input placeholder="Campaign Subject *" value={subject} onChange={(e) => setSubject(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
          <input placeholder="Preview Text" value={previewText} onChange={(e) => setPreviewText(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        </div>
        <textarea rows={4} placeholder="Newsletter commentary & executive briefing (Markdown) *" value={bodyMarkdown} onChange={(e) => setBodyMarkdown(e.target.value)} className="w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />

        <div className="grid gap-4 sm:grid-cols-2 text-xs">
          <div>
            <p className="font-semibold text-[#111111] mb-1.5">Include Articles</p>
            <div className="max-h-32 overflow-y-auto space-y-1 border border-[#4A3522]/30 p-2">
              {articles.slice(0, 8).map((a) => (
                <label key={a.id} className="flex items-center gap-2">
                  <input type="checkbox" checked={selectedArticleIds.includes(a.id)} onChange={() => toggleId(a.id, selectedArticleIds, setSelectedArticleIds)} />
                  <span className="truncate">{a.title}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <p className="font-semibold text-[#111111] mb-1.5">Include Publications</p>
            <div className="max-h-32 overflow-y-auto space-y-1 border border-[#4A3522]/30 p-2">
              {publications.slice(0, 6).map((p) => (
                <label key={p.id} className="flex items-center gap-2">
                  <input type="checkbox" checked={selectedPublicationIds.includes(p.id)} onChange={() => toggleId(p.id, selectedPublicationIds, setSelectedPublicationIds)} />
                  <span className="truncate">{p.title}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={() => createCampaign("save_draft")} className="border border-[#2C1E12] px-4 py-2 text-xs font-semibold uppercase">
            Save Draft
          </button>
          <button type="button" onClick={() => createCampaign("send_now")} className="bg-[#2C1E12] px-4 py-2 text-xs font-semibold text-[#EDE7DB] uppercase">
            Dispatch Campaign
          </button>
        </div>
        {msg && <p className="text-xs font-semibold text-[#111111]">{msg}</p>}
      </div>

      {/* Campaigns & Subscribers */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-[#4A3522] bg-[#E4DDD0] p-5">
          <h2 className="font-serif-display text-lg font-bold text-[#111111]">Campaign History</h2>
          <div className="mt-3 divide-y divide-[#4A3522]/25 text-xs">
            {campaigns.length === 0 ? (
              <p className="py-4 text-[#4A3522]">No campaigns created yet.</p>
            ) : (
              campaigns.map((c) => (
                <div key={c.id} className="py-2.5 flex justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#111111]">{c.subject}</p>
                    <p className="text-[#4A3522]">Recipients: {c.recipientCount} · Delivered: {c.deliveredCount}</p>
                  </div>
                  <span className="uppercase text-[10px] font-semibold">{c.status}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="border border-[#4A3522] bg-[#E4DDD0] p-5">
          <h2 className="font-serif-display text-lg font-bold text-[#111111]">Subscribers</h2>
          <div className="mt-3 divide-y divide-[#4A3522]/25 text-xs">
            {subscribers.length === 0 ? (
              <p className="py-4 text-[#4A3522]">No subscribers registered yet.</p>
            ) : (
              subscribers.map((s) => (
                <div key={s.id} className="py-2.5 flex justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#111111]">{s.email}</p>
                    <p className="text-[#4A3522]">{s.fullName || "Reader"} · {formatInstitutionalDate(s.createdAt)}</p>
                  </div>
                  <span className="uppercase text-[10px] font-semibold">{s.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
