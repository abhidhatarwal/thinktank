"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { Publication, PublicationCategory, ResearchArea } from "@/lib/types";
import { slugifyText } from "@/lib/utils";

export function PublicationsAdminClient({
  publications,
  categories,
  researchAreas,
}: {
  publications: Publication[];
  categories: PublicationCategory[];
  researchAreas: ResearchArea[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [abstract, setAbstract] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [researchAreaId, setResearchAreaId] = useState(researchAreas[0]?.id || "");
  const [publicationYear, setPublicationYear] = useState(2026);
  const [pageCount, setPageCount] = useState(24);
  const [doi, setDoi] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [pdfStoragePath, setPdfStoragePath] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("isPrivate", String(!isPublic));
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { asset?: { storagePath: string; publicUrl?: string }; error?: string };
    if (!res.ok || !data.asset) {
      setMsg(data.error || "PDF upload failed.");
      return;
    }
    setPdfStoragePath(data.asset.storagePath);
    if (data.asset.publicUrl) setPdfUrl(data.asset.publicUrl);
    setMsg(`PDF uploaded (${file.name}).`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/publications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        slug: slug || slugifyText(title),
        abstract,
        authorName,
        categoryId,
        researchAreaId,
        publicationYear,
        pageCount,
        doi: doi || null,
        pdfStoragePath,
        pdfUrl,
        isPublic,
        isFeatured: true,
        status: "published",
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Failed to save publication.");
      return;
    }
    setMsg("Publication published to repository.");
    setTitle("");
    setSlug("");
    setAbstract("");
    setAuthorName("");
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#4A3522] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#111111]">Publications Repository</h1>
        <p className="text-xs text-[#4A3522]">Upload research papers, policy briefs, and monographs with PDF access control.</p>
      </div>

      <form onSubmit={handleSubmit} className="border border-[#4A3522] bg-[#E4DDD0] p-6 space-y-4">
        <h2 className="font-serif-display text-lg font-bold text-[#111111]">Publish New Document</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input required placeholder="Publication Title *" value={title} onChange={(e) => { setTitle(e.target.value); setSlug(slugifyText(e.target.value)); }} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />
          <input required placeholder="URL Slug *" value={slug} onChange={(e) => setSlug(slugifyText(e.target.value))} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-mono" />
          <input required placeholder="Author Name *" value={authorName} onChange={(e) => setAuthorName(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={researchAreaId} onChange={(e) => setResearchAreaId(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs">
            {researchAreas.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" value={publicationYear} onChange={(e) => setPublicationYear(Number(e.target.value))} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" placeholder="Year" />
            <input type="number" value={pageCount} onChange={(e) => setPageCount(Number(e.target.value))} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" placeholder="Pages" />
          </div>
          <input placeholder="DOI (optional)" value={doi} onChange={(e) => setDoi(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
            Publicly downloadable (uncheck for staff-only private document)
          </label>
        </div>

        <textarea required rows={3} placeholder="Executive Abstract *" value={abstract} onChange={(e) => setAbstract(e.target.value)} className="w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="text-xs font-semibold text-[#111111]">
            Attach PDF (max 4 MB):{" "}
            <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="ml-2 text-xs" />
          </label>
          <button type="submit" className="bg-[#2C1E12] px-5 py-2.5 text-xs font-semibold text-[#EDE7DB] uppercase">
            Publish Document
          </button>
        </div>

        {msg && <p className="text-xs font-semibold text-[#111111]">{msg}</p>}
      </form>

      <div className="overflow-x-auto border border-[#4A3522] bg-[#E4DDD0]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#2C1E12] text-[#EDE7DB] uppercase">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Access</th>
              <th className="px-4 py-3">Downloads</th>
              <th className="px-4 py-3">PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#4A3522]/25">
            {publications.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-semibold text-[#111111]">{p.title}</td>
                <td className="px-4 py-3">{p.categoryName}</td>
                <td className="px-4 py-3">{p.isPublic ? "Public" : "Restricted"}</td>
                <td className="px-4 py-3">{p.downloadCount}</td>
                <td className="px-4 py-3">
                  <a href={`/api/publications/${p.id}/download`} className="underline text-[#111111]">Download</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
