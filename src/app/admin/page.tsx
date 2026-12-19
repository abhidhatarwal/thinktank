import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getRolePortalVisibility } from "@/lib/portal-visibility";
import { getRoleDisplayName, hasMinimumRole } from "@/lib/rbac";
import { getCurrentSession } from "@/lib/services/auth";
import {
  getAdminOverviewMetrics,
  getAnalyticsSummaryAdmin,
  getSiteSettings,
} from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const session = await getCurrentSession();
  if (!session) return null;

  const settings = await getSiteSettings();
  const roleVisibility = getRolePortalVisibility(session.user.roleSlug, settings.portalVisibility);
  const { overviewSections, hiddenPages } = roleVisibility;
  const hiddenSet = new Set(hiddenPages);
  const isAdminOrAbove = hasMinimumRole(session.user.roleSlug, "admin");
  const isEditorOrAbove = hasMinimumRole(session.user.roleSlug, "editor");

  const [metrics, analytics] = await Promise.all([
    getAdminOverviewMetrics(session.user),
    overviewSections.activitySummary ? getAnalyticsSummaryAdmin() : Promise.resolve(null),
  ]);

  const cards = [
    { label: "Published Articles", value: metrics.publishedArticles, href: "/admin/articles", minRole: "researcher" as const },
    { label: "Research Papers", value: metrics.totalPublications, href: "/admin/publications", minRole: "editor" as const },
    { label: "Active Contributors", value: metrics.totalContributors, href: "/admin/contributors", minRole: "editor" as const },
    { label: "Newsletter Subscribers", value: metrics.activeSubscribers, href: "/admin/newsletter", minRole: "admin" as const },
    { label: "Publication Downloads", value: metrics.totalDownloads, href: "/admin/publications", minRole: "admin" as const },
    { label: "Contact Enquiries", value: metrics.totalEnquiries, href: "/admin/enquiries", minRole: "admin" as const },
    { label: "Upcoming Events", value: metrics.upcomingEvents, href: "/admin/events", minRole: "admin" as const },
    { label: "Pending Editorial Reviews", value: metrics.pendingReviews, href: "/admin/reviews", minRole: "researcher" as const },
  ].filter(
    (card) =>
      hasMinimumRole(session.user.roleSlug, card.minRole) &&
      (!isAdminOrAbove ? !hiddenSet.has(card.href) || card.minRole !== "admin" : !hiddenSet.has(card.href))
  );

  const quickActions = [
    { label: "Write or Edit Research Articles", href: "/admin/articles", minRole: "researcher" as const },
    { label: "Editorial Review Queue", href: "/admin/reviews", minRole: "researcher" as const },
    { label: "Research Categories & Tags", href: "/admin/categories", minRole: "editor" as const },
    { label: "Intelligence Desk", href: "/admin/intelligence", minRole: "editor" as const },
    { label: "Upload & Manage Publications", href: "/admin/publications", minRole: "admin" as const },
    { label: "Review Contact Enquiries", href: "/admin/enquiries", minRole: "admin" as const },
    { label: "Manage Events & Registrations", href: "/admin/events", minRole: "admin" as const },
    { label: "Dispatch Registry & Campaigns", href: "/admin/newsletter", minRole: "admin" as const },
    { label: "Manage Staff & Editorial Members", href: "/admin/users", minRole: "admin" as const },
    { label: "Security & Audit Logs", href: "/admin/audit-logs", minRole: "super_admin" as const },
  ].filter((item) => hasMinimumRole(session.user.roleSlug, item.minRole) && !hiddenSet.has(item.href));

  const showSideColumn = overviewSections.operationalActions || overviewSections.activitySummary;
  const nothingEnabled =
    !overviewSections.metricsGrid &&
    !overviewSections.recentManuscripts &&
    !overviewSections.operationalActions &&
    !overviewSections.activitySummary;

  return (
    <div className="space-y-8 text-[#111111]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#2C1E12] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-wider text-[#111111] uppercase">
            Institutional Overview
          </h1>
          <p className="mt-1 text-xs text-[#4A3522]">
            Signed in as {session.user.fullName} ({getRoleDisplayName(session.user.roleSlug).toUpperCase()})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {isAdminOrAbove && (
            <Link
              href="/admin/settings#overview-visibility"
              className="border border-[#4A3522] bg-[#E4DDD0] px-4 py-2.5 text-xs font-bold tracking-wider text-[#111111] uppercase hover:bg-[#DCD3C4]"
            >
              Configure Overview Sections
            </Link>
          )}
          <Link
            href="/admin/articles/new"
            className="border border-[#2C1E12] bg-[#2C1E12] px-4 py-2.5 text-xs font-bold tracking-wider text-[#EDE7DB] uppercase hover:bg-[#111111]"
          >
            + New Article Draft
          </Link>
        </div>
      </div>

      {/* Archival Ledger Metrics Grid */}
      {overviewSections.metricsGrid && cards.length > 0 && (
        <div
          data-overview-section="metricsGrid"
          className="grid border border-[#4A3522] bg-[#E4DDD0] sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#4A3522]/35"
        >
          {cards.map((c) => {
            const canLink = hasMinimumRole(session.user.roleSlug, c.href === "/admin/publications" || c.href === "/admin/contributors" ? "admin" : "researcher");
            return canLink ? (
              <Link
                key={c.label}
                href={c.href}
                className="border-b border-[#4A3522]/35 p-5 hover:bg-[#DCD3C4] transition-colors"
              >
                <p className="text-[11px] font-bold tracking-wider text-[#4A3522] uppercase">
                  {c.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-[#111111]">{c.value}</p>
              </Link>
            ) : (
              <div key={c.label} className="border-b border-[#4A3522]/35 p-5">
                <p className="text-[11px] font-bold tracking-wider text-[#4A3522] uppercase">
                  {c.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-[#111111]">{c.value}</p>
              </div>
            );
          })}
        </div>
      )}

      {(overviewSections.recentManuscripts || showSideColumn) && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Recent Manuscripts */}
          {overviewSections.recentManuscripts && (
            <div
              data-overview-section="recentManuscripts"
              className={`${showSideColumn ? "lg:col-span-7" : "lg:col-span-12"} border border-[#4A3522] bg-[#E4DDD0] p-6`}
            >
              <div className="flex items-center justify-between border-b border-[#2C1E12] pb-3">
                <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">
                  {isEditorOrAbove ? "Recent Manuscripts" : "My Manuscripts"}
                </h2>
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
                        <p className="text-[#4A3522]">
                          {a.categoryName} · Updated {formatInstitutionalDate(a.updatedAt)}
                        </p>
                      </div>
                      <span className="shrink-0 border border-[#4A3522] bg-[#EDE7DB] px-2 py-0.5 text-[10px] font-bold text-[#2C1E12] uppercase">
                        {a.status.replace(/_/g, " ")}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Operational Desk Actions & Activity */}
          {showSideColumn && (
            <div className={`${overviewSections.recentManuscripts ? "lg:col-span-5" : "lg:col-span-12"} space-y-6`}>
              {overviewSections.operationalActions && (
                <div
                  data-overview-section="operationalActions"
                  className="border border-[#4A3522] bg-[#E4DDD0] p-6"
                >
                  <h2 className="border-b border-[#2C1E12] pb-3 text-base font-bold tracking-wider text-[#111111] uppercase">
                    Operational Actions
                  </h2>
                  {quickActions.length === 0 ? (
                    <p className="mt-4 text-xs text-[#4A3522]">No quick actions currently visible.</p>
                  ) : (
                    <ul className="mt-4 divide-y divide-[#4A3522]/25 text-xs">
                      {quickActions.map((item) => (
                        <li key={item.href} className="py-2.5">
                          <Link
                            href={item.href}
                            className="flex items-center justify-between font-bold text-[#111111] hover:underline"
                          >
                            <span>{item.label}</span>
                            <ArrowRight className="h-3.5 w-3.5 text-[#4A3522]" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {overviewSections.activitySummary && analytics && (
                <div
                  data-overview-section="activitySummary"
                  className="border border-[#4A3522] bg-[#E4DDD0] p-6"
                >
                  <div className="flex items-center justify-between border-b border-[#2C1E12] pb-3">
                    <h2 className="text-base font-bold tracking-wider text-[#111111] uppercase">
                      Activity Summary
                    </h2>
                    {isAdminOrAbove && !hiddenSet.has("/admin/analytics") && (
                      <Link
                        href="/admin/analytics"
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#4A3522] underline hover:text-[#111111]"
                      >
                        Analytics <ArrowRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="border border-[#4A3522]/40 bg-[#EDE7DB] p-3">
                      <p className="text-[#4A3522]">Page Views</p>
                      <p className="mt-1 text-lg font-bold text-[#111111]">{analytics.totalPageViews}</p>
                    </div>
                    <div className="border border-[#4A3522]/40 bg-[#EDE7DB] p-3">
                      <p className="text-[#4A3522]">Article Reads</p>
                      <p className="mt-1 text-lg font-bold text-[#111111]">{analytics.totalArticleViews}</p>
                    </div>
                    <div className="border border-[#4A3522]/40 bg-[#EDE7DB] p-3">
                      <p className="text-[#4A3522]">Search Queries</p>
                      <p className="mt-1 text-lg font-bold text-[#111111]">{analytics.totalSearches}</p>
                    </div>
                    {isAdminOrAbove && (
                      <div className="border border-[#4A3522]/40 bg-[#EDE7DB] p-3">
                        <p className="text-[#4A3522]">Open Enquiries</p>
                        <p className="mt-1 text-lg font-bold text-[#111111]">{metrics.openEnquiries}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {nothingEnabled && (
        <div className="border border-[#4A3522] bg-[#E4DDD0] p-6 text-xs text-[#4A3522]">
          All Overview summary blocks are currently hidden for the {getRoleDisplayName(session.user.roleSlug)} profile. Use the sidebar navigation or{" "}
          <Link href="/admin/articles" className="font-bold text-[#111111] underline">
            open Articles
          </Link>{" "}
          to continue working.
        </div>
      )}
    </div>
  );
}
