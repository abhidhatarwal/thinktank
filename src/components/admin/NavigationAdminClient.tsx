"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { NavigationItem } from "@/lib/types";

export function NavigationAdminClient({ items }: { items: NavigationItem[] }) {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [href, setHref] = useState("");
  const [displayOrder, setDisplayOrder] = useState(items.length + 1);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/admin/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "navigation",
        label,
        href,
        location: "header",
        displayOrder,
        isVisible: true,
        openInNewTab: false,
      }),
    });
    setLabel("");
    setHref("");
    router.refresh();
  };

  const toggleVisible = async (item: NavigationItem) => {
    await fetch("/api/admin/pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "navigation", ...item, isVisible: !item.isVisible }),
    });
    router.refresh();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/pages?navId=${id}`, { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#DFD8CA] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#101A2C]">Navigation Management</h1>
      </div>

      <form onSubmit={handleAdd} className="grid gap-3 border border-[#DFD8CA] bg-white p-5 sm:grid-cols-4">
        <input required placeholder="Label *" value={label} onChange={(e) => setLabel(e.target.value)} className="border border-[#C9C1B2] px-3 py-2 text-xs" />
        <input required placeholder="Path (e.g. /research) *" value={href} onChange={(e) => setHref(e.target.value)} className="border border-[#C9C1B2] px-3 py-2 text-xs" />
        <input type="number" value={displayOrder} onChange={(e) => setDisplayOrder(Number(e.target.value))} className="border border-[#C9C1B2] px-3 py-2 text-xs" />
        <button type="submit" className="bg-[#101A2C] px-4 py-2 text-xs font-semibold text-white uppercase">Add Nav Link</button>
      </form>

      <div className="border border-[#DFD8CA] bg-white divide-y divide-[#ECE7DC]">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between px-4 py-3 text-xs">
            <div>
              <span className="font-semibold text-[#101A2C]">{item.label}</span>{" "}
              <span className="font-mono text-[#747D89]">({item.href})</span>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => toggleVisible(item)} className="border px-2.5 py-1">
                {item.isVisible ? "Visible" : "Hidden"}
              </button>
              <button type="button" onClick={() => remove(item.id)} className="border border-red-300 px-2.5 py-1 text-red-800">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
