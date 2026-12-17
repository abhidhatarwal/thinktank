"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dataset } from "@/lib/types";
import { slugifyText } from "@/lib/utils";

export function DatasetsAdminClient({ datasets }: { datasets: Dataset[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Geoeconomics");
  const [description, setDescription] = useState("");
  const [methodology, setMethodology] = useState("");
  const [limitations, setLimitations] = useState("");
  const [coveragePeriod, setCoveragePeriod] = useState("2022–2026");
  const [chartType, setChartType] = useState<Dataset["chartType"]>("bar");
  const [labelsCsv, setLabelsCsv] = useState("Q1,Q2,Q3,Q4");
  const [valuesCsv, setValuesCsv] = useState("42,58,64,71");
  const [datasetLabel, setDatasetLabel] = useState("Index Score");
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const labels = labelsCsv.split(",").map((s) => s.trim()).filter(Boolean);
    const values = valuesCsv.split(",").map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
    const res = await fetch("/api/admin/intelligence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "dataset",
        title,
        slug: slug || slugifyText(title),
        category,
        description,
        methodology,
        limitations,
        coveragePeriod,
        lastUpdatedLabel: "2026",
        chartType,
        labels,
        datasetLabel,
        values,
        status: "published",
      }),
    });
    if (res.ok) {
      setMsg("Dataset published.");
      setTitle("");
      setSlug("");
      router.refresh();
    } else {
      const err = (await res.json()) as { error?: string };
      setMsg(err.error || "Failed to save dataset.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#4A3522] pb-4">
        <h1 className="font-serif-display text-2xl font-bold text-[#111111]">Data &amp; Datasets</h1>
      </div>

      <form onSubmit={handleSubmit} className="border border-[#4A3522] bg-[#E4DDD0] p-6 space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <input required placeholder="Dataset Title *" value={title} onChange={(e) => { setTitle(e.target.value); setSlug(slugifyText(e.target.value)); }} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
          <input required placeholder="Slug *" value={slug} onChange={(e) => setSlug(slugifyText(e.target.value))} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-mono" />
          <input required placeholder="Category *" value={category} onChange={(e) => setCategory(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
          <select value={chartType} onChange={(e) => setChartType(e.target.value as Dataset["chartType"])} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs">
            <option value="bar">Bar Chart</option>
            <option value="line">Line Chart</option>
            <option value="doughnut">Doughnut Chart</option>
            <option value="radar">Radar Chart</option>
          </select>
          <input required placeholder="Coverage Period *" value={coveragePeriod} onChange={(e) => setCoveragePeriod(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
          <input required placeholder="Series Label *" value={datasetLabel} onChange={(e) => setDatasetLabel(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input required placeholder="Labels (comma-separated)" value={labelsCsv} onChange={(e) => setLabelsCsv(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
          <input required placeholder="Values (comma-separated numbers)" value={valuesCsv} onChange={(e) => setValuesCsv(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        </div>
        <textarea required rows={2} placeholder="Description *" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        <div className="grid gap-3 sm:grid-cols-2">
          <textarea required rows={2} placeholder="Methodology *" value={methodology} onChange={(e) => setMethodology(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
          <textarea required rows={2} placeholder="Limitations *" value={limitations} onChange={(e) => setLimitations(e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        </div>
        <button type="submit" className="bg-[#2C1E12] px-5 py-2.5 text-xs font-semibold text-[#EDE7DB] uppercase">Publish Dataset</button>
        {msg && <p className="text-xs font-semibold">{msg}</p>}
      </form>

      <div className="border border-[#4A3522] bg-[#E4DDD0] divide-y divide-[#4A3522]/25">
        {datasets.map((d) => (
          <div key={d.id} className="px-4 py-3 text-xs">
            <p className="font-semibold text-[#111111]">{d.title}</p>
            <p className="text-[#4A3522]">{d.category} · {d.chartType} · {d.coveragePeriod}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
