import { hasMinimumRole } from "./rbac";
import type { RoleSlug } from "./types";

export type StaffRoleKey = "super_admin" | "admin" | "editor" | "researcher";

export type OverviewSectionKey =
  | "metricsGrid"
  | "recentManuscripts"
  | "operationalActions"
  | "activitySummary";

export interface RolePortalVisibilityConfig {
  overviewSections: Record<OverviewSectionKey, boolean>;
  hiddenPages: string[];
}

export type PortalVisibilityMap = Record<StaffRoleKey, RolePortalVisibilityConfig>;

export const STAFF_ROLE_KEYS: StaffRoleKey[] = ["super_admin", "admin", "editor", "researcher"];

export const OVERVIEW_SECTION_DEFINITIONS: Array<{
  key: OverviewSectionKey;
  label: string;
  description: string;
}> = [
  {
    key: "metricsGrid",
    label: "Metrics Summary Grid",
    description: "Top counter cards (published articles, papers, subscribers, downloads, enquiries, events, reviews).",
  },
  {
    key: "recentManuscripts",
    label: "Recent Manuscripts",
    description: "List of latest drafts and published research manuscripts.",
  },
  {
    key: "operationalActions",
    label: "Operational Actions",
    description: "Quick shortcut links to permitted editorial and management tools.",
  },
  {
    key: "activitySummary",
    label: "Activity Summary",
    description: "Site-wide page views, article reads, search queries, and open enquiries.",
  },
];

export const PORTAL_NAV_DEFINITIONS: Array<{
  label: string;
  href: string;
  minRole: RoleSlug;
}> = [
  { label: "Overview", href: "/admin", minRole: "researcher" },
  { label: "Articles", href: "/admin/articles", minRole: "researcher" },
  { label: "Editorial Reviews", href: "/admin/reviews", minRole: "researcher" },
  { label: "Publications", href: "/admin/publications", minRole: "admin" },
  { label: "Research Categories", href: "/admin/categories", minRole: "editor" },
  { label: "Research Tags", href: "/admin/tags", minRole: "editor" },
  { label: "Contributors", href: "/admin/contributors", minRole: "admin" },
  { label: "Intelligence Desk", href: "/admin/intelligence", minRole: "editor" },
  { label: "Country Profiles", href: "/admin/countries", minRole: "editor" },
  { label: "Data & Datasets", href: "/admin/datasets", minRole: "editor" },
  { label: "Events", href: "/admin/events", minRole: "admin" },
  { label: "Registrations", href: "/admin/registrations", minRole: "admin" },
  { label: "Newsletter", href: "/admin/newsletter", minRole: "admin" },
  { label: "Contact Enquiries", href: "/admin/enquiries", minRole: "admin" },
  { label: "Media Library", href: "/admin/media", minRole: "researcher" },
  { label: "Users & Permissions", href: "/admin/users", minRole: "admin" },
  { label: "Website Pages", href: "/admin/pages", minRole: "admin" },
  { label: "Navigation", href: "/admin/navigation", minRole: "admin" },
  { label: "SEO Management", href: "/admin/seo", minRole: "editor" },
  { label: "Analytics", href: "/admin/analytics", minRole: "admin" },
  { label: "Audit Logs", href: "/admin/audit-logs", minRole: "super_admin" },
  { label: "General Settings", href: "/admin/settings", minRole: "admin" },
];

export const DEFAULT_PORTAL_VISIBILITY: PortalVisibilityMap = {
  super_admin: {
    overviewSections: {
      metricsGrid: true,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: true,
    },
    hiddenPages: [],
  },
  admin: {
    overviewSections: {
      metricsGrid: true,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: true,
    },
    hiddenPages: [],
  },
  editor: {
    overviewSections: {
      metricsGrid: false,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: false,
    },
    hiddenPages: [],
  },
  researcher: {
    overviewSections: {
      metricsGrid: false,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: false,
    },
    hiddenPages: [],
  },
};

export function normalizePortalVisibility(raw: unknown): PortalVisibilityMap {
  const input = (raw && typeof raw === "object" ? raw : {}) as Partial<
    Record<StaffRoleKey, Partial<RolePortalVisibilityConfig>>
  >;
  const result = {} as PortalVisibilityMap;

  for (const roleKey of STAFF_ROLE_KEYS) {
    const defaults = DEFAULT_PORTAL_VISIBILITY[roleKey];
    const roleRaw = input[roleKey];
    const rawSections = (roleRaw?.overviewSections ?? {}) as Partial<Record<OverviewSectionKey, unknown>>;
    const rawHidden = Array.isArray(roleRaw?.hiddenPages) ? roleRaw.hiddenPages : defaults.hiddenPages;

    const validHrefs = new Set(
      PORTAL_NAV_DEFINITIONS.filter((n) => hasMinimumRole(roleKey, n.minRole)).map((n) => n.href)
    );
    const hiddenPages = Array.from(
      new Set(
        rawHidden.filter(
          (href): href is string =>
            typeof href === "string" &&
            validHrefs.has(href) &&
            href !== "/admin" &&
            !(roleKey === "super_admin" && href === "/admin/settings")
        )
      )
    );

    result[roleKey] = {
      overviewSections: {
        metricsGrid:
          typeof rawSections.metricsGrid === "boolean"
            ? rawSections.metricsGrid
            : defaults.overviewSections.metricsGrid,
        recentManuscripts:
          typeof rawSections.recentManuscripts === "boolean"
            ? rawSections.recentManuscripts
            : defaults.overviewSections.recentManuscripts,
        operationalActions:
          typeof rawSections.operationalActions === "boolean"
            ? rawSections.operationalActions
            : defaults.overviewSections.operationalActions,
        activitySummary:
          typeof rawSections.activitySummary === "boolean"
            ? rawSections.activitySummary
            : defaults.overviewSections.activitySummary,
      },
      hiddenPages,
    };
  }

  return result;
}

export function getRolePortalVisibility(
  roleSlug: RoleSlug,
  portalVisibility?: PortalVisibilityMap | null
): RolePortalVisibilityConfig {
  const normalized = normalizePortalVisibility(portalVisibility);
  if (roleSlug === "super_admin" || roleSlug === "admin" || roleSlug === "editor" || roleSlug === "researcher") {
    return normalized[roleSlug];
  }
  return {
    overviewSections: {
      metricsGrid: false,
      recentManuscripts: false,
      operationalActions: false,
      activitySummary: false,
    },
    hiddenPages: PORTAL_NAV_DEFINITIONS.map((n) => n.href),
  };
}
