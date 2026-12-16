"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { CountryProfile, Region } from "@/lib/types";
import { slugifyText } from "@/lib/utils";

export function CountriesAdminClient({ countries, regions }: { countries: CountryProfile[]; regions: Region[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [isoCode, setIsoCode] = useState("");
  const [regionId, setRegionId] = useState(regions[0]?.id || "");
  const [capital, setCapital] = useState("");
  const [overview, setOverview] = useState("");
  const [politicalSystem, setPoliticalSystem] = useState("");
  const [economySummary, setEconomySummary] = useState("");
  const [foreignRelations, setForeignRelations] = useState("");
  const [strategicPartnerships, setStrategicPartnerships] = useState("");
  const [defencePolicy, setDefencePolicy] = useState("");
  const [historicalContext, setHistoricalContext] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/intelligence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "country_profile",
        name,
        slug: slug || slugifyText(name),
        isoCode: isoCode.toUpperCase(),
        regionId,
        capital,
        overview,
        politicalSystem,
        economySummary,
        foreignRelations,
        strategicPartnerships,
        defencePolicy,
        historicalContext,
        status: "published",
        isDemonstration: false,
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Failed to save country profile.");
      return;
    }
    setMsg("Country profile saved.");
    setName("");
    setSlug("");
    setIsoCode("");
    setOverview("");
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#4A3522] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#111111]">Country Profiles</h1>
      </div>

      <form onSubmit={handleSubmit} className="border border-[#4A3522] bg-[#ECE2CC] p-6 space-y-4">
        <h2 className="font-serif-display text-lg font-bold text-[#111111]">Create Country Dossier</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <input required placeholder="Country Name *" value={name} onChange={(e) => { setName(e.target.value); setSlug(slugifyText(e.target.value)); }} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
          <input required placeholder="Slug *" value={slug} onChange={(e) => setSlug(slugifyText(e.target.value))} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs font-mono" />
          <input required maxLength={2} placeholder="ISO Code (e.g. FR) *" value={isoCode} onChange={(e) => setIsoCode(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs uppercase" />
          <select value={regionId} onChange={(e) => setRegionId(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs">
            {regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <input placeholder="Capital" value={capital} onChange={(e) => setCapital(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        </div>
        <textarea required rows={2} placeholder="Overview *" value={overview} onChange={(e) => setOverview(e.target.value)} className="w-full border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        <div className="grid gap-3 sm:grid-cols-2">
          <textarea required rows={2} placeholder="Political System *" value={politicalSystem} onChange={(e) => setPoliticalSystem(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
          <textarea required rows={2} placeholder="Economy *" value={economySummary} onChange={(e) => setEconomySummary(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
          <textarea required rows={2} placeholder="Foreign Relations *" value={foreignRelations} onChange={(e) => setForeignRelations(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
          <textarea required rows={2} placeholder="Strategic Partnerships *" value={strategicPartnerships} onChange={(e) => setStrategicPartnerships(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
          <textarea required rows={2} placeholder="Defence Policy *" value={defencePolicy} onChange={(e) => setDefencePolicy(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
          <textarea required rows={2} placeholder="Historical Context *" value={historicalContext} onChange={(e) => setHistoricalContext(e.target.value)} className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs" />
        </div>
        <button type="submit" className="bg-[#2C1E12] px-5 py-2.5 text-xs font-semibold text-[#F6F1E3] uppercase">Publish Country Dossier</button>
        {msg && <p className="text-xs font-semibold">{msg}</p>}
      </form>

      <div className="border border-[#4A3522] bg-[#ECE2CC] divide-y divide-[#4A3522]/25">
        {countries.map((c) => (
          <div key={c.id} className="flex items-center justify-between px-4 py-3 text-xs">
            <div>
              <p className="font-semibold text-[#111111]">{c.name} ({c.isoCode})</p>
              <p className="text-[#4A3522]">{c.regionName} · {c.capital}</p>
            </div>
            <a href={`/intelligence/countries/${c.slug}`} className="underline text-[#111111]">View Dossier</a>
          </div>
        ))}
      </div>
    </div>
  );
}
