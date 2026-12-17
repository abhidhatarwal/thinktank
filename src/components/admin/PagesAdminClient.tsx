"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { WebsitePage } from "@/lib/types";

export function PagesAdminClient({ pages }: { pages: WebsitePage[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<WebsitePage>(pages[0]);
  const [title, setTitle] = useState(pages[0]?.title || "");
  const [subtitle, setSubtitle] = useState(pages[0]?.subtitle || "");
  const [contentMarkdown, setContentMarkdown] = useState(pages[0]?.contentMarkdown || "");
  const [msg, setMsg] = useState<string | null>(null);

  const choose = (p: WebsitePage) => {
    setSelected(p);
    setTitle(p.title);
    setSubtitle(p.subtitle || "");
    setContentMarkdown(p.contentMarkdown);
    setMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "page",
        id: selected.id,
        slug: selected.slug,
        title,
        subtitle,
        contentMarkdown,
        pageType: selected.pageType,
        isPublished: true,
      }),
    });
    if (res.ok) {
      setMsg(`Saved /${selected.slug}`);
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#4A3522] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#111111]">Website Pages</h1>
        <p className="text-xs text-[#4A3522]">Manage institutional and legal policy pages.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {pages.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => choose(p)}
            className={`border px-3 py-1.5 text-xs font-semibold ${
              selected?.id === p.id ? "border-[#2C1E12] bg-[#2C1E12] text-[#EDE7DB]" : "border-[#4A3522] bg-[#E4DDD0]"
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      {selected && (
        <form onSubmit={handleSave} className="border border-[#4A3522] bg-[#E4DDD0] p-6 space-y-4">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm font-semibold" />
          <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Subtitle" className="w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
          <textarea rows={10} value={contentMarkdown} onChange={(e) => setContentMarkdown(e.target.value)} className="w-full border border-[#4A3522] bg-[#EDE7DB] p-3 font-mono text-xs" />
          <button type="submit" className="bg-[#2C1E12] px-5 py-2.5 text-xs font-semibold text-[#EDE7DB] uppercase">Save Page</button>
          {msg && <p className="text-xs font-semibold">{msg}</p>}
        </form>
      )}
    </div>
  );
}
