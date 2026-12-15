"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { Contributor, ContributorRoleTitle } from "@/lib/types";
import { slugifyText } from "@/lib/utils";

const ROLES: ContributorRoleTitle[] = [
  "Founder",
  "Director",
  "Research Director",
  "Senior Research Fellow",
  "Research Fellow",
  "Associate Fellow",
  "Visiting Fellow",
  "Research Associate",
  "Guest Contributor",
  "Editorial Board Member",
];

export function ContributorsAdminClient({ contributors }: { contributors: Contributor[] }) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [slug, setSlug] = useState("");
  const [roleTitle, setRoleTitle] = useState<ContributorRoleTitle>("Research Fellow");
  const [positionSummary, setPositionSummary] = useState("");
  const [biography, setBiography] = useState("");
  const [interests, setInterests] = useState("");
  const [isDemonstration, setIsDemonstration] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/contributors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        slug: slug || slugifyText(fullName),
        roleTitle,
        positionSummary,
        biography,
        researchInterests: interests.split(",").map((s) => s.trim()).filter(Boolean),
        isDemonstration,
        isActive: true,
        isFeatured: false,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Failed to save contributor.");
      return;
    }
    setMsg("Contributor saved.");
    setFullName("");
    setSlug("");
    setPositionSummary("");
    setBiography("");
    setInterests("");
    router.refresh();
  };

  const toggleActive = async (c: Contributor) => {
    await fetch("/api/contributors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...c, isActive: !c.isActive }),
    });
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#DFD8CA] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#101A2C]">Contributors Directory</h1>
      </div>

      <form onSubmit={handleCreate} className="border border-[#DFD8CA] bg-white p-6 space-y-4">
        <h2 className="font-serif-display text-lg font-bold text-[#101A2C]">Add Contributor Profile</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input required placeholder="Full Name *" value={fullName} onChange={(e) => { setFullName(e.target.value); setSlug(slugifyText(e.target.value)); }} className="border border-[#C9C1B2] px-3 py-2 text-sm" />
          <input required placeholder="Slug *" value={slug} onChange={(e) => setSlug(slugifyText(e.target.value))} className="border border-[#C9C1B2] px-3 py-2 text-xs font-mono" />
          <select value={roleTitle} onChange={(e) => setRoleTitle(e.target.value as ContributorRoleTitle)} className="border border-[#C9C1B2] px-3 py-2 text-xs">
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <input required placeholder="Position Summary *" value={positionSummary} onChange={(e) => setPositionSummary(e.target.value)} className="border border-[#C9C1B2] px-3 py-2 text-xs" />
        </div>
        <input placeholder="Research Interests (comma-separated)" value={interests} onChange={(e) => setInterests(e.target.value)} className="w-full border border-[#C9C1B2] px-3 py-2 text-xs" />
        <textarea required rows={3} placeholder="Biography *" value={biography} onChange={(e) => setBiography(e.target.value)} className="w-full border border-[#C9C1B2] px-3 py-2 text-sm" />
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={isDemonstration} onChange={(e) => setIsDemonstration(e.target.checked)} />
            Mark as Demonstration Profile
          </label>
          <button type="submit" className="bg-[#101A2C] px-5 py-2.5 text-xs font-semibold text-white uppercase">
            Save Contributor
          </button>
        </div>
        {msg && <p className="text-xs font-semibold text-[#101A2C]">{msg}</p>}
      </form>

      <div className="border border-[#DFD8CA] bg-white divide-y divide-[#ECE7DC]">
        {contributors.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
            <div>
              <p className="font-semibold text-[#101A2C]">{c.fullName}</p>
              <p className="text-[#747D89]">{c.roleTitle} · {c.positionSummary}</p>
            </div>
            <button
              type="button"
              onClick={() => toggleActive(c)}
              className={`border px-3 py-1 font-semibold ${
                c.isActive ? "border-emerald-400 bg-emerald-50 text-emerald-900" : "border-slate-300 bg-slate-100 text-slate-700"
              }`}
            >
              {c.isActive ? "Active (Click to Deactivate)" : "Inactive (Click to Activate)"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
