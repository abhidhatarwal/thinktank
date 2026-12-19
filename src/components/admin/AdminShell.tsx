"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckSquare,
  Compass,
  Database,
  ExternalLink,
  FileText,
  FolderTree,
  Globe,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  Menu,
  MessageSquare,
  Navigation,
  Search,
  Settings,
  Shield,
  Tag,
  Users,
  X,
} from "lucide-react";
import { getRolePortalVisibility, type PortalVisibilityMap } from "@/lib/portal-visibility";
import { getRoleDisplayName, getRolePortalLabel, hasMinimumRole } from "@/lib/rbac";
import type { RoleSlug, UserProfile } from "@/lib/types";
import { SignOutButton } from "../auth/SignOutButton";
import { TddLogo } from "../ui/TddLogo";

interface NavDef {
  label: string;
  href: string;
  minRole: RoleSlug;
  icon: React.ComponentType<{ className?: string }>;
}

const ADMIN_NAV: NavDef[] = [
  { label: "Overview", href: "/admin", minRole: "researcher", icon: LayoutDashboard },
  { label: "Articles", href: "/admin/articles", minRole: "researcher", icon: FileText },
  { label: "Editorial Reviews", href: "/admin/reviews", minRole: "researcher", icon: CheckSquare },
  { label: "Publications", href: "/admin/publications", minRole: "admin", icon: BookOpen },
  { label: "Research Categories", href: "/admin/categories", minRole: "editor", icon: FolderTree },
  { label: "Research Tags", href: "/admin/tags", minRole: "editor", icon: Tag },
  { label: "Contributors", href: "/admin/contributors", minRole: "admin", icon: Users },
  { label: "Intelligence Desk", href: "/admin/intelligence", minRole: "editor", icon: Compass },
  { label: "Country Profiles", href: "/admin/countries", minRole: "editor", icon: Globe },
  { label: "Data & Datasets", href: "/admin/datasets", minRole: "editor", icon: Database },
  { label: "Events", href: "/admin/events", minRole: "admin", icon: Calendar },
  { label: "Registrations", href: "/admin/registrations", minRole: "admin", icon: Users },
  { label: "Newsletter", href: "/admin/newsletter", minRole: "admin", icon: Mail },
  { label: "Contact Enquiries", href: "/admin/enquiries", minRole: "admin", icon: MessageSquare },
  { label: "Media Library", href: "/admin/media", minRole: "researcher", icon: ImageIcon },
  { label: "Users & Permissions", href: "/admin/users", minRole: "admin", icon: Shield },
  { label: "Website Pages", href: "/admin/pages", minRole: "admin", icon: FileText },
  { label: "Navigation", href: "/admin/navigation", minRole: "admin", icon: Navigation },
  { label: "SEO Management", href: "/admin/seo", minRole: "editor", icon: Search },
  { label: "Analytics", href: "/admin/analytics", minRole: "admin", icon: BarChart3 },
  { label: "Audit Logs", href: "/admin/audit-logs", minRole: "super_admin", icon: History },
  { label: "General Settings", href: "/admin/settings", minRole: "admin", icon: Settings },
];

export function AdminShell({
  user,
  portalVisibility,
  children,
}: {
  user: UserProfile;
  mode?: "supabase" | "local_store";
  portalVisibility?: PortalVisibilityMap;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const roleVisibility = getRolePortalVisibility(user.roleSlug, portalVisibility);
  const hiddenSet = new Set(roleVisibility.hiddenPages);
  const visibleNav = ADMIN_NAV.filter(
    (item) => hasMinimumRole(user.roleSlug, item.minRole) && !hiddenSet.has(item.href)
  );
  const isRouteHidden =
    pathname !== "/admin" &&
    pathname !== "/admin/settings" &&
    roleVisibility.hiddenPages.some((href) => pathname?.startsWith(href));

  return (
    <div className="admin-ui min-h-screen flex bg-[#EDE7DB] text-[#111111]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 flex-col bg-[#E4DDD0] text-[#111111] border-r border-[#2C1E12] transition-transform lg:static lg:flex lg:translate-x-0 ${
          sidebarOpen ? "flex translate-x-0" : "hidden -translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#4A3522]/45 px-4 py-4">
          <Link href="/admin">
            <TddLogo variant="light" compact />
          </Link>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#2C1E12]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-[#4A3522]/45 px-4 py-3 text-xs">
          <p className="font-bold text-[#111111] truncate">{user.fullName}</p>
          <p className="font-label-meta mt-0.5 text-[10px] font-bold tracking-widest text-[#4A3522] uppercase">
            {getRoleDisplayName(user.roleSlug)}
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5" aria-label="Admin Modules">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/admin" ? pathname === "/admin" : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2.5 border-b border-[#4A3522]/20 px-3 py-2 text-xs transition-colors ${
                  active
                    ? "bg-[#2C1E12] text-[#EDE7DB] font-bold"
                    : "text-[#2C1E12] font-medium hover:bg-[#DCD3C4] hover:text-[#111111]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#4A3522]/45 p-3 space-y-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-bold text-[#111111] hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
          >
            View Public Site <ExternalLink className="h-3 w-3" />
          </Link>
          <div className="flex justify-center">
            <SignOutButton />
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2C1E12] bg-[#EDE7DB] px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="shrink-0 border border-[#4A3522] bg-[#E4DDD0] p-1.5 text-[#111111] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-label-meta truncate text-xs font-bold tracking-wider text-[#111111] uppercase">
              TDD Institutional Portal
            </span>
          </div>
          <span className="shrink-0 border border-[#4A3522] bg-[#E4DDD0] px-2.5 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#2C1E12]">
            {getRolePortalLabel(user.roleSlug)}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {isRouteHidden ? (
            <div className="border border-[#4A3522] bg-[#E4DDD0] p-6 text-xs text-[#111111]">
              <h2 className="text-base font-bold uppercase tracking-wider">Section Hidden</h2>
              <p className="mt-2 text-[#4A3522]">
                This portal section has been hidden for the {getRoleDisplayName(user.roleSlug)} profile by an administrator.
              </p>
              <Link
                href="/admin"
                className="mt-4 inline-block border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 font-bold text-[#EDE7DB] uppercase hover:bg-[#111111]"
              >
                Return to Overview
              </Link>
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
