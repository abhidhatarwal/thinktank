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
      <div className="border-b border-[#DFD8CA] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#101A2C]">{title}</h1>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-3 border border-[#DFD8CA] bg-white p-5 sm:grid-cols-4">
        <input required placeholder="Name *" value={name} onChange={(e) => { setName(e.target.value); setSlug(slugifyText(e.target.value)); }} className="border border-[#C9C1B2] px-3 py-2 text-xs" />
        <input required placeholder="Slug *" value={slug} onChange={(e) => setSlug(slugifyText(e.target.value))} className="border border-[#C9C1B2] px-3 py-2 text-xs font-mono" />
        <input placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} className="border border-[#C9C1B2] px-3 py-2 text-xs" />
        <button type="submit" className="bg-[#101A2C] px-4 py-2 text-xs font-semibold text-white uppercase">
          Add {type === "category" ? "Category" : "Tag"}
        </button>
        {msg && <p className="sm:col-span-4 text-xs text-[#101A2C]">{msg}</p>}
      </form>

      <div className="border border-[#DFD8CA] bg-white divide-y divide-[#ECE7DC]">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between px-4 py-3 text-xs">
            <div>
              <p className="font-semibold text-[#101A2C]">{item.name}</p>
              {item.description && <p className="text-[#747D89]">{item.description}</p>}
            </div>
            <span className="font-mono text-[#747D89]">{item.slug}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
