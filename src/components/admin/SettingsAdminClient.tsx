"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { SiteSettings } from "@/lib/types";

export function SettingsAdminClient({ initialSettings }: { initialSettings: SiteSettings }) {
  const router = useRouter();
  const [form, setForm] = useState<SiteSettings>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const updateField = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setMsg(data.error || "Failed to save settings.");
        return;
      }
      setMsg("Institutional settings updated.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#4A3522] pb-4">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#111111]">General Settings</h1>
          <p className="text-xs text-[#4A3522]">Configure institutional branding, social links, SEO defaults, and platform modes.</p>
        </div>
        <button type="submit" disabled={saving} className="bg-[#2C1E12] px-5 py-2.5 text-xs font-semibold text-[#EDE7DB] uppercase">
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {msg && <div className="border border-[#4A3522] bg-[#E4DDD0] p-3 text-xs text-[#111111]">{msg}</div>}

      <div className="grid gap-6 border border-[#4A3522] bg-[#E4DDD0] p-6 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase text-[#111111]">Website Title</label>
          <input value={form.siteTitle} onChange={(e) => updateField("siteTitle", e.target.value)} className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#111111]">Abbreviation</label>
          <input value={form.siteAbbreviation} onChange={(e) => updateField("siteAbbreviation", e.target.value)} className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#111111]">Tagline</label>
          <input value={form.tagline} onChange={(e) => updateField("tagline", e.target.value)} className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#111111]">Contact Email</label>
          <input type="email" value={form.contactEmail} onChange={(e) => updateField("contactEmail", e.target.value)} className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[#111111]">Hero Supporting Statement</label>
          <textarea rows={2} value={form.heroStatement} onChange={(e) => updateField("heroStatement", e.target.value)} className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[#111111]">Institutional Summary</label>
          <textarea rows={3} value={form.institutionalSummary} onChange={(e) => updateField("institutionalSummary", e.target.value)} className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase text-[#111111]">Footer Description</label>
          <textarea rows={2} value={form.footerDescription} onChange={(e) => updateField("footerDescription", e.target.value)} className="mt-1 w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm" />
        </div>
      </div>

      <div className="grid gap-4 border border-[#4A3522] bg-[#E4DDD0] p-6 sm:grid-cols-2">
        <h2 className="sm:col-span-2 font-serif-display text-lg font-bold text-[#111111]">Social Media Links</h2>
        <input placeholder="LinkedIn URL" value={form.socialLinkedin || ""} onChange={(e) => updateField("socialLinkedin", e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        <input placeholder="X (Twitter) URL" value={form.socialX || ""} onChange={(e) => updateField("socialX", e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        <input placeholder="Instagram URL" value={form.socialInstagram || ""} onChange={(e) => updateField("socialInstagram", e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        <input placeholder="YouTube URL" value={form.socialYoutube || ""} onChange={(e) => updateField("socialYoutube", e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
      </div>

      <div className="grid gap-4 border border-[#4A3522] bg-[#E4DDD0] p-6 sm:grid-cols-2">
        <h2 className="sm:col-span-2 font-serif-display text-lg font-bold text-[#111111]">SEO &amp; Platform Governance</h2>
        <input placeholder="Default SEO Title" value={form.seoDefaultTitle} onChange={(e) => updateField("seoDefaultTitle", e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        <input placeholder="Default SEO Description" value={form.seoDefaultDescription} onChange={(e) => updateField("seoDefaultDescription", e.target.value)} className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs" />
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={form.newsletterDoubleOptIn} onChange={(e) => updateField("newsletterDoubleOptIn", e.target.checked)} />
          Require double opt-in verification for newsletter subscriptions
        </label>
        <label className="flex items-center gap-2 text-xs">
          <input type="checkbox" checked={form.maintenanceMode} onChange={(e) => updateField("maintenanceMode", e.target.checked)} />
          Enable public maintenance notice banner
        </label>
      </div>
    </form>
  );
}
