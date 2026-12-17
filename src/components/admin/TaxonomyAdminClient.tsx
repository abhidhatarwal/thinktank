"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { slugifyText } from "@/lib/utils";

export function TaxonomyAdminClient({
  type,
  title,
  items,
}: {
  type: "category" | "tag";
  title: string;
  items: Array<{ id: string; name: string; slug: string; description?: string }>;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/taxonomy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, name, slug: slug || slugifyText(name), description }),
    });
    if (res.ok) {
      setName("");
      setSlug("");
      setDescription("");
      setMsg(`${type === "category" ? "Category" : "Tag"} added.`);
      router.refresh();
    } else {
      const err = (await res.json()) as { error?: string };
      setMsg(err.error || "Failed to add.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#4A3522] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#111111]">{title}</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-3 border border-[#4A3522] bg-[#E4DDD0] p-5 sm:grid-cols-4">
        <input required placeholder="Name *" value={name} onChange={(e) => { setName(e.target.value); setSlug(slugifyText(e.target.value)); }} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        <input required placeholder="Slug *" value={slug} onChange={(e) => setSlug(slugifyText(e.target.value))} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-mono" />
        <input placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        <button type="submit" className="bg-[#2C1E12] px-4 py-2 text-xs font-semibold text-[#EDE7DB] uppercase">
          Add {type === "category" ? "Category" : "Tag"}
        </button>
        {msg && <p className="sm:col-span-4 text-xs text-[#111111]">{msg}</p>}
      </form>

      <div className="border border-[#4A3522] bg-[#E4DDD0] divide-y divide-[#4A3522]/25">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between px-4 py-3 text-xs">
            <div>
              <p className="font-semibold text-[#111111]">{item.name}</p>
              {item.description && <p className="text-[#4A3522]">{item.description}</p>}
            </div>
            <span className="font-mono text-[#4A3522]">{item.slug}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
