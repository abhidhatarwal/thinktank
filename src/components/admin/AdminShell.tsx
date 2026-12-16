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
import { hasMinimumRole } from "@/lib/rbac";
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
  { label: "Users & Permissions", href: "/admin/users", minRole: "super_admin", icon: Shield },
  { label: "Website Pages", href: "/admin/pages", minRole: "admin", icon: FileText },
  { label: "Navigation", href: "/admin/navigation", minRole: "admin", icon: Navigation },
  { label: "SEO Management", href: "/admin/seo", minRole: "editor", icon: Search },
  { label: "Analytics", href: "/admin/analytics", minRole: "admin", icon: BarChart3 },
  { label: "Audit Logs", href: "/admin/audit-logs", minRole: "admin", icon: History },
  { label: "General Settings", href: "/admin/settings", minRole: "admin", icon: Settings },
];

export function AdminShell({
  user,
  mode,
  children,
}: {
  user: UserProfile;
  mode: "supabase" | "local_store";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = ADMIN_NAV.filter((item) => hasMinimumRole(user.roleSlug, item.minRole));

  return (
    <div className="admin-ui min-h-screen flex bg-[#FAF8F3]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 flex-col bg-[#101A2C] text-white border-r border-[#23324D] transition-transform lg:static lg:flex lg:translate-x-0 ${
          sidebarOpen ? "flex translate-x-0" : "hidden -translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#23324D] px-4 py-4">
          <Link href="/admin">
            <TddLogo variant="dark" compact />
          </Link>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#B69A62]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-[#23324D] px-4 py-3 text-xs">
          <p className="font-semibold text-white truncate">{user.fullName}</p>
          <p className="font-label-meta mt-0.5 text-[10px] tracking-widest text-[#B69A62] uppercase">
            {user.roleSlug.replace("_", " ")}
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
                className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#B69A62] text-[#101A2C] font-semibold"
                    : "text-[#D8D3C8] hover:bg-[#192740] hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#23324D] p-3 space-y-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 border border-[#2D3E5E] px-3 py-2 text-xs text-[#F4F0E7] hover:border-[#B69A62]"
          >
            View Public Site <ExternalLink className="h-3 w-3" />
          </Link>
          <div className="flex justify-center">
            <SignOutButton dark />
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFD8CA] bg-white px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="shrink-0 border border-[#D8D1C5] p-1.5 text-[#101A2C] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-label-meta truncate text-xs font-semibold tracking-wider text-[#101A2C] uppercase">
              TDD CMS &amp; Governance
            </span>
          </div>
          <span
            className={`shrink-0 px-2.5 py-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider ${
              mode === "supabase"
                ? "bg-emerald-50 text-emerald-900 border border-emerald-300"
                : "bg-[#F4F0E7] text-[#101A2C] border border-[#B69A62]"
            }`}
          >
            {mode === "supabase" ? "Supabase Connected" : "Local Mode"}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
