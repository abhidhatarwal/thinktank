"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { ConfidenceLevel, IntelligenceEntry, Region, VerificationStatus } from "@/lib/types";
import { slugifyText } from "@/lib/utils";

export function IntelligenceAdminClient({
  entries,
  regions,
}: {
  entries: IntelligenceEntry[];
  regions: Region[];
}) {
  const router = useRouter();
  const [headline, setHeadline] = useState("");
  const [slug, setSlug] = useState("");
  const [entryType, setEntryType] = useState<IntelligenceEntry["entryType"]>("situation_monitor");
  const [countryOrRegion, setCountryOrRegion] = useState("");
  const [regionId, setRegionId] = useState(regions[0]?.id || "");
  const [subject, setSubject] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>("verified_public_record");
  const [confidenceAssessment, setConfidenceAssessment] = useState<ConfidenceLevel>("High");
  const [analyticalContext, setAnalyticalContext] = useState("");
  const [verificationMethodology, setVerificationMethodology] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/intelligence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "intelligence_entry",
        headline,
        slug: slug || slugifyText(headline),
        entryType,
        countryOrRegion,
        regionId,
        subject,
        verificationStatus,
        confidenceAssessment,
        analyticalContext,
        verificationMethodology: verificationMethodology || null,
        status: "published",
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(data.error || "Failed to save entry.");
      return;
    }
    setMsg("Intelligence entry published.");
    setHeadline("");
    setSlug("");
    setAnalyticalContext("");
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#4A3522] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#111111]">Intelligence Desk Management</h1>
        <p className="text-xs text-[#4A3522]">Publish verified Global Situation Monitor and lawful OSINT entries.</p>
      </div>

      <form onSubmit={handleSubmit} className="border border-[#4A3522] bg-[#E4DDD0] p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <input required placeholder="Headline *" value={headline} onChange={(e) => { setHeadline(e.target.value); setSlug(slugifyText(e.target.value)); }} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />
          <input required placeholder="Slug *" value={slug} onChange={(e) => setSlug(slugifyText(e.target.value))} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-mono" />
          <select value={entryType} onChange={(e) => setEntryType(e.target.value as IntelligenceEntry["entryType"])} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs">
            <option value="situation_monitor">Global Situation Monitor</option>
            <option value="osint_research">OSINT Research</option>
          </select>
          <input required placeholder="Country or Region Label *" value={countryOrRegion} onChange={(e) => setCountryOrRegion(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
          <select value={regionId} onChange={(e) => setRegionId(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs">
            {regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <input required placeholder="Subject *" value={subject} onChange={(e) => setSubject(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
          <select value={verificationStatus} onChange={(e) => setVerificationStatus(e.target.value as VerificationStatus)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs">
            <option value="verified_public_record">Verified Public Record</option>
            <option value="corroborated_osint">Corroborated OSINT</option>
            <option value="developing_unverified">Developing / Unverified</option>
          </select>
          <select value={confidenceAssessment} onChange={(e) => setConfidenceAssessment(e.target.value as ConfidenceLevel)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs">
            <option value="High">Confidence: High</option>
            <option value="Moderate">Confidence: Moderate</option>
            <option value="Low">Confidence: Low</option>
            <option value="Preliminary">Confidence: Preliminary</option>
          </select>
        </div>
        <textarea required rows={3} placeholder="Analytical Context *" value={analyticalContext} onChange={(e) => setAnalyticalContext(e.target.value)} className="w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />
        <input placeholder="Verification Methodology (public records, satellite cross-check...)" value={verificationMethodology} onChange={(e) => setVerificationMethodology(e.target.value)} className="w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        <button type="submit" className="bg-[#2C1E12] px-5 py-2.5 text-xs font-semibold text-[#EDE7DB] uppercase">Publish Entry</button>
        {msg && <p className="text-xs font-semibold text-[#111111]">{msg}</p>}
      </form>

      <div className="border border-[#4A3522] bg-[#E4DDD0] divide-y divide-[#4A3522]/25">
        {entries.map((entry) => (
          <div key={entry.id} className="p-4 text-xs">
            <p className="font-semibold text-[#111111]">{entry.headline}</p>
            <p className="text-[#4A3522]">{entry.entryType} · {entry.countryOrRegion} · {entry.verificationStatus} ({entry.confidenceAssessment})</p>
          </div>
        ))}
      </div>
    </div>
  );
}
