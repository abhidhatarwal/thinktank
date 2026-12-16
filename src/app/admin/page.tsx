import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { DemoContentControl } from "@/components/admin/DemoContentControl";
import { getCurrentSession } from "@/lib/services/auth";
import { getAdminOverviewMetrics, getAnalyticsSummaryAdmin, getSiteSettings } from "@/lib/services/repository";
import { getIntegrationStatus } from "@/lib/supabase/config";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getCurrentSession();
  if (!session) return null;

  const [metrics, analytics, settings] = await Promise.all([
    getAdminOverviewMetrics(session.user),
    getAnalyticsSummaryAdmin(),
    getSiteSettings(),
  ]);

  const integrations = getIntegrationStatus();

  const cards = [
    { label: "Published Articles", value: metrics.publishedArticles, href: "/admin/articles" },
    { label: "Research Papers", value: metrics.totalPublications, href: "/admin/publications" },
    { label: "Active Contributors", value: metrics.totalContributors, href: "/admin/contributors" },
    { label: "Newsletter Subscribers", value: metrics.activeSubscribers, href: "/admin/newsletter" },
    { label: "Publication Downloads", value: metrics.totalDownloads, href: "/admin/publications" },
    { label: "Contact Enquiries", value: metrics.totalEnquiries, href: "/admin/enquiries" },
    { label: "Upcoming Events", value: metrics.upcomingEvents, href: "/admin/events" },
    { label: "Pending Editorial Reviews", value: metrics.pendingReviews, href: "/admin/reviews" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFD8CA] pb-4">
        <div>
          <h1 className="font-serif-display text-3xl font-bold text-[#101A2C]">Institutional Overview</h1>
          <p className="mt-1 text-xs text-[#747D89]">
            Editorial workflow summary, repository metrics, and integration readiness.
          </p>
        </div>
        <Link
          href="/admin/articles/new"
          className="bg-[#101A2C] px-4 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#1E2E4A]"
        >
          + New Article Draft
        </Link>
      </div>

      {/* Super Admin Demo Content Toggle */}
      {session.user.roleSlug === "super_admin" && (
        <DemoContentControl
          demoContentRemoved={settings.demoContentRemoved}
          storageMode={integrations.mode}
        />
      )}

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="border border-[#DFD8CA] bg-white p-5 hover:border-[#B69A62] transition-colors"
          >
            <p className="font-label-meta text-[11px] font-semibold tracking-wider text-[#747D89] uppercase">
              {c.label}
            </p>
            <p className="font-serif-display mt-2 text-3xl font-bold text-[#101A2C]">{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Articles */}
        <div className="lg:col-span-7 border border-[#DFD8CA] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#ECE7DC] pb-3">
            <h2 className="font-serif-display text-xl font-bold text-[#101A2C]">Recent Manuscripts</h2>
            <Link href="/admin/articles" className="text-xs font-semibold text-[#101A2C] hover:text-[#B69A62]">
              Manage All →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-[#ECE7DC]">
            {metrics.recentArticles.map((a) => (
              <div key={a.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <Link href={`/admin/articles/${a.id}`} className="font-semibold text-[#101A2C] hover:text-[#B69A62]">
                    {a.title}
                  </Link>
                  <p className="text-[#747D89]">{a.categoryName} · Updated {formatInstitutionalDate(a.updatedAt)}</p>
                </div>
                <span className="shrink-0 border border-[#D8D1C5] bg-[#FAF8F3] px-2 py-0.5 text-[10px] font-semibold uppercase">
                  {a.status.replace(/_/g, " ")}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* System & Integration Readiness + Activity */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-[#DFD8CA] bg-white p-6">
            <h2 className="font-serif-display text-xl font-bold text-[#101A2C] border-b border-[#ECE7DC] pb-3">
              External Integration Status
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs">
              {[
                { name: "Supabase PostgreSQL & Auth", ready: integrations.supabase },
                { name: "Supabase Service Role (Admin)", ready: integrations.supabaseServiceRole },
                { name: "Resend Transactional Email", ready: integrations.resend },
                { name: "Optional AI Research Key", ready: integrations.aiAssistant },
              ].map((item) => (
                <li key={item.name} className="flex items-center justify-between">
                  <span className="text-[#17191D]">{item.name}</span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 font-semibold ${
                      item.ready ? "bg-emerald-50 text-emerald-800" : "bg-[#F4F0E7] text-[#747D89]"
                    }`}
                  >
                    {item.ready ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                    {item.ready ? "Connected" : "Awaiting Credentials"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-[#DFD8CA] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#ECE7DC] pb-3">
              <h2 className="font-serif-display text-xl font-bold text-[#101A2C]">Activity Summary</h2>
              <Link href="/admin/analytics" className="inline-flex items-center gap-1 text-xs font-semibold text-[#101A2C]">
                Analytics <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#FAF8F3] p-3">
                <p className="text-[#747D89]">Page Views</p>
                <p className="mt-1 text-lg font-bold text-[#101A2C]">{analytics.totalPageViews}</p>
              </div>
              <div className="bg-[#FAF8F3] p-3">
                <p className="text-[#747D89]">Article Reads</p>
                <p className="mt-1 text-lg font-bold text-[#101A2C]">{analytics.totalArticleViews}</p>
              </div>
              <div className="bg-[#FAF8F3] p-3">
                <p className="text-[#747D89]">Search Queries</p>
                <p className="mt-1 text-lg font-bold text-[#101A2C]">{analytics.totalSearches}</p>
              </div>
              <div className="bg-[#FAF8F3] p-3">
                <p className="text-[#747D89]">Open Enquiries</p>
                <p className="mt-1 text-lg font-bold text-[#101A2C]">{metrics.openEnquiries}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
