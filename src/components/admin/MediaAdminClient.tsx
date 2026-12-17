"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { MediaAsset } from "@/lib/types";

export function MediaAdminClient({ assets }: { assets: MediaAsset[] }) {
  const router = useRouter();
  const [altText, setAltText] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("altText", altText || file.name);
    fd.append("isPrivate", String(isPrivate));
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Upload failed.");
      return;
    }
    setMsg(`Uploaded ${file.name}.`);
    setAltText("");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#4A3522] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#111111]">Media Library</h1>
        <p className="text-xs text-[#4A3522]">Upload validated images or PDF documents (max 4 MB).</p>
      </div>

      <div className="border border-[#4A3522] bg-[#E4DDD0] p-5 space-y-3 text-xs">
        <div className="flex flex-wrap gap-4 items-center">
          <input
            placeholder="Alt text / description"
            value={altText}
            onChange={(e) => setAltText(e.target.value)}
            className="border border-[#4A3522] px-3 py-2 flex-1 min-w-48"
          />
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} />
            Private Staff Asset
          </label>
          <label className="bg-[#2C1E12] px-4 py-2 text-[#EDE7DB] font-semibold uppercase cursor-pointer">
            Upload File
            <input type="file" accept="image/*,application/pdf" onChange={handleUpload} className="hidden" />
          </label>
        </div>
        {msg && <p className="font-semibold text-[#111111]">{msg}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {assets.map((m) => (
          <div key={m.id} className="border border-[#4A3522] bg-[#E4DDD0] p-4 text-xs space-y-1">
            <p className="font-semibold text-[#111111] truncate">{m.fileName}</p>
            <p className="text-[#4A3522]">
              {m.mimeType} · {(m.fileSizeBytes / 1024).toFixed(1)} KB · {m.isPrivate ? "Private" : "Public"}
            </p>
            {m.publicUrl && (
              <p className="font-mono text-[11px] text-[#2C1E12] truncate">{m.publicUrl}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
