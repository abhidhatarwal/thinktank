"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_PORTAL_VISIBILITY,
  normalizePortalVisibility,
  OVERVIEW_SECTION_DEFINITIONS,
  PORTAL_NAV_DEFINITIONS,
  STAFF_ROLE_KEYS,
  type OverviewSectionKey,
  type PortalVisibilityMap,
  type StaffRoleKey,
} from "@/lib/portal-visibility";
import { getRoleDisplayName, hasMinimumRole } from "@/lib/rbac";
import type { RoleSlug, SiteSettings } from "@/lib/types";

export function SettingsAdminClient({
  initialSettings,
  actorRole = "admin",
}: {
  initialSettings: SiteSettings;
  actorRole?: RoleSlug;
}) {
  const router = useRouter();
  const [form, setForm] = useState<SiteSettings>(() => ({
    ...initialSettings,
    portalVisibility: normalizePortalVisibility(initialSettings.portalVisibility),
  }));
  const [selectedRole, setSelectedRole] = useState<StaffRoleKey>(
    actorRole === "super_admin" ? "editor" : "researcher"
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const portalVisibility: PortalVisibilityMap = normalizePortalVisibility(form.portalVisibility);
  const editableRoles: StaffRoleKey[] =
    actorRole === "super_admin"
      ? STAFF_ROLE_KEYS
      : STAFF_ROLE_KEYS.filter((r) => r !== "super_admin");

  const updateField = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleOverviewSection = (roleKey: StaffRoleKey, sectionKey: OverviewSectionKey) => {
    const next = normalizePortalVisibility(portalVisibility);
    next[roleKey] = {
      ...next[roleKey],
      overviewSections: {
        ...next[roleKey].overviewSections,
        [sectionKey]: !next[roleKey].overviewSections[sectionKey],
      },
    };
    updateField("portalVisibility", next);
  };

  const togglePortalPage = (roleKey: StaffRoleKey, href: string) => {
    if (href === "/admin") return;
    if (roleKey === "super_admin" && href === "/admin/settings") return;
    const next = normalizePortalVisibility(portalVisibility);
    const currentHidden = new Set(next[roleKey].hiddenPages);
    if (currentHidden.has(href)) {
      currentHidden.delete(href);
    } else {
      currentHidden.add(href);
    }
    next[roleKey] = {
      ...next[roleKey],
      hiddenPages: Array.from(currentHidden),
    };
    updateField("portalVisibility", next);
  };

  const resetRoleDefaults = (roleKey: StaffRoleKey) => {
    const next = normalizePortalVisibility(portalVisibility);
    next[roleKey] = {
      overviewSections: { ...DEFAULT_PORTAL_VISIBILITY[roleKey].overviewSections },
      hiddenPages: [...DEFAULT_PORTAL_VISIBILITY[roleKey].hiddenPages],
    };
    updateField("portalVisibility", next);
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
      const data = (await res.json()) as { error?: string; settings?: SiteSettings };
      if (!res.ok) {
        setMsg(data.error || "Failed to save settings.");
        return;
      }
      if (data.settings) {
        setForm({
          ...data.settings,
          portalVisibility: normalizePortalVisibility(data.settings.portalVisibility),
        });
      }
      setMsg("Institutional settings and profile section visibility updated.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const activeRoleConfig = portalVisibility[selectedRole];
  const roleNavCandidates = PORTAL_NAV_DEFINITIONS.filter(
    (item) => hasMinimumRole(selectedRole, item.minRole) && item.href !== "/admin"
  );

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#4A3522] pb-4">
        <div>
          <h1 className="font-serif-display text-2xl font-bold text-[#111111]">General Settings</h1>
          <p className="text-xs text-[#4A3522]">
            Configure institutional branding, social links, SEO defaults, and per-profile portal visibility.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-[#2C1E12] px-5 py-2.5 text-xs font-semibold text-[#EDE7DB] uppercase hover:bg-[#111111]"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {msg && (
        <div role="status" className="border border-[#4A3522] bg-[#E4DDD0] p-3 text-xs text-[#111111]">
          {msg}
        </div>
      )}

      {/* Role Overview & Section Visibility Matrix */}
      <div id="overview-visibility" className="space-y-5 border border-[#4A3522] bg-[#E4DDD0] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#4A3522]/40 pb-3">
          <div>
            <h2 className="font-serif-display text-lg font-bold text-[#111111]">
              Profile Overview &amp; Portal Section Visibility
            </h2>
            <p className="text-xs text-[#4A3522]">
              Choose which Overview summary blocks and Portal navigation pages are shown or hidden for each institutional profile.
            </p>
          </div>
          <button
            type="button"
            onClick={() => resetRoleDefaults(selectedRole)}
            className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-1.5 text-[11px] font-bold uppercase text-[#111111] hover:bg-[#DCD3C4]"
          >
            Reset {getRoleDisplayName(selectedRole)} Defaults
          </button>
        </div>

        {/* Profile Selector Tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Profile visibility selector">
          {editableRoles.map((roleKey) => {
            const active = selectedRole === roleKey;
            return (
              <button
                key={roleKey}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedRole(roleKey)}
                className={`border px-3.5 py-2 text-xs font-bold uppercase transition-colors ${
                  active
                    ? "border-[#2C1E12] bg-[#2C1E12] text-[#EDE7DB]"
                    : "border-[#4A3522] bg-[#EDE7DB] text-[#111111] hover:bg-[#DCD3C4]"
                }`}
              >
                {getRoleDisplayName(roleKey)}
              </button>
            );
          })}
        </div>

        {/* Overview Sections Checkboxes */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#2C1E12]">
            Overview Page Sections ({getRoleDisplayName(selectedRole)})
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {OVERVIEW_SECTION_DEFINITIONS.map((sec) => {
              const checked = activeRoleConfig.overviewSections[sec.key];
              return (
                <label
                  key={sec.key}
                  className="flex cursor-pointer items-start gap-2.5 border border-[#4A3522]/50 bg-[#EDE7DB] p-3 text-xs"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleOverviewSection(selectedRole, sec.key)}
                    className="mt-0.5"
                  />
                  <div>
                    <span className="font-bold text-[#111111]">{sec.label}</span>
                    <p className="mt-0.5 text-[11px] text-[#4A3522]">{sec.description}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Sidebar Portal Pages Checkboxes */}
        <div className="space-y-2 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#2C1E12]">
            Portal Navigation Sections ({getRoleDisplayName(selectedRole)})
          </h3>
          <p className="text-[11px] text-[#4A3522]">
            Uncheck any section below to hide that page from the {getRoleDisplayName(selectedRole)} sidebar and quick actions.
          </p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {roleNavCandidates.map((item) => {
              const isLocked = selectedRole === "super_admin" && item.href === "/admin/settings";
              const isVisible = !activeRoleConfig.hiddenPages.includes(item.href);
              return (
                <label
                  key={item.href}
                  className="flex cursor-pointer items-center justify-between gap-2 border border-[#4A3522]/40 bg-[#EDE7DB] px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2 font-medium text-[#111111]">
                    <input
                      type="checkbox"
                      checked={isVisible}
                      disabled={isLocked}
                      onChange={() => togglePortalPage(selectedRole, item.href)}
                    />
                    {item.label}
                  </span>
                  {isLocked && <span className="text-[10px] text-[#4A3522]">Required</span>}
                </label>
              );
            })}
          </div>
        </div>
      </div>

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
