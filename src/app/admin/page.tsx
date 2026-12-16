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
    <div className="space-y-8 text-[#111111]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2C1E12] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-wider text-[#111111] uppercase">
            Institutional Overview
          </h1>
          <p className="mt-1 text-xs text-[#4A3522]">
            Signed in as {session.user.fullName} ({session.user.roleSlug.replace("_", " ").toUpperCase()})
          </p>
        </div>
        <Link
          href="/admin/articles/new"
          className="border border-[#2C1E12] bg-[#2C1E12] px-4 py-2.5 text-xs font-bold tracking-wider text-[#F6F1E3] uppercase hover:bg-[#111111]"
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

      {/* Archival Ledger Metrics Grid */}
      <div className="grid border border-[#4A3522] bg-[#ECE2CC] sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#4A3522]/35">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="border-b border-[#4A3522]/35 p-5 hover:bg-[#E5D9BF] transition-colors"
          >
            <p className="text-[11px] font-bold tracking-wider text-[#4A3522] uppercase">
              {c.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-[#111111]">{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Manuscripts */}
        <div className="lg:col-span-7 border border-[#4A3522] bg-[#ECE2CC] p-6">
          <div className="flex items-center justify-between border-b border-[#2C1E12] pb-3">
            <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">Recent Manuscripts</h2>
            <Link href="/admin/articles" className="text-xs font-bold text-[#4A3522] underline hover:text-[#111111]">
              Manage All →
            </Link>
          </div>
          {metrics.recentArticles.length === 0 ? (
            <p className="mt-4 text-xs text-[#4A3522]">No manuscripts recorded yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-[#4A3522]/25">
              {metrics.recentArticles.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <div>
                    <Link href={`/admin/articles/${a.id}`} className="font-bold text-[#111111] hover:underline">
                      {a.title}
                    </Link>
                    <p className="text-[#4A3522]">{a.categoryName} · Updated {formatInstitutionalDate(a.updatedAt)}</p>
                  </div>
                  <span className="shrink-0 border border-[#4A3522] bg-[#F6F1E3] px-2 py-0.5 text-[10px] font-bold text-[#2C1E12] uppercase">
                    {a.status.replace(/_/g, " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* System & Integration Readiness + Activity */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-[#4A3522] bg-[#ECE2CC] p-6">
            <h2 className="border-b border-[#2C1E12] pb-3 text-base font-bold tracking-wider text-[#111111] uppercase">
              System Connections
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs">
              {[
                { name: "Supabase PostgreSQL & Auth", ready: integrations.supabase },
                { name: "Supabase Service Role (Admin)", ready: integrations.supabaseServiceRole },
                { name: "Resend Transactional Email", ready: integrations.resend },
                { name: "Optional AI Research Key", ready: integrations.aiAssistant },
              ].map((item) => (
                <li key={item.name} className="flex items-center justify-between gap-2">
                  <span className="text-[#111111]">{item.name}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 border border-[#4A3522] bg-[#F6F1E3] px-2 py-0.5 text-[10px] font-bold text-[#2C1E12] uppercase">
                    {item.ready ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                    {item.ready ? "Connected" : "Awaiting Credentials"}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-[#4A3522] bg-[#ECE2CC] p-6">
            <div className="flex items-center justify-between border-b border-[#2C1E12] pb-3">
              <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">Activity Summary</h2>
              <Link href="/admin/analytics" className="inline-flex items-center gap-1 text-xs font-bold text-[#4A3522] underline hover:text-[#111111]">
                Analytics <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div className="border border-[#4A3522]/40 bg-[#F6F1E3] p-3">
                <p className="text-[#4A3522]">Page Views</p>
                <p className="mt-1 text-lg font-bold text-[#111111]">{analytics.totalPageViews}</p>
              </div>
              <div className="border border-[#4A3522]/40 bg-[#F6F1E3] p-3">
                <p className="text-[#4A3522]">Article Reads</p>
                <p className="mt-1 text-lg font-bold text-[#111111]">{analytics.totalArticleViews}</p>
              </div>
              <div className="border border-[#4A3522]/40 bg-[#F6F1E3] p-3">
                <p className="text-[#4A3522]">Search Queries</p>
                <p className="mt-1 text-lg font-bold text-[#111111]">{analytics.totalSearches}</p>
              </div>
              <div className="border border-[#4A3522]/40 bg-[#F6F1E3] p-3">
                <p className="text-[#4A3522]">Open Enquiries</p>
                <p className="mt-1 text-lg font-bold text-[#111111]">{metrics.openEnquiries}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
