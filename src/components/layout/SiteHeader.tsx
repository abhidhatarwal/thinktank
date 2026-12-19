"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { getRolePortalLabel } from "@/lib/rbac";
import type { NavigationItem, ResearchArea, UserProfile } from "@/lib/types";
import { TddLogo } from "../ui/TddLogo";

interface SiteHeaderProps {
  navItems: NavigationItem[];
  researchAreas: ResearchArea[];
  currentUser: UserProfile | null;
}

export function SiteHeader({ navItems, currentUser }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  const isStaff = currentUser && currentUser.roleSlug !== "subscriber";

  return (
    <header className="sticky top-0 z-40 border-b border-[#2C1E12] bg-[#EDE7DB]">
      {/* Compact library nameplate & actions */}
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        <Link href="/" className="inline-flex min-w-0 shrink items-center focus:outline-none" aria-label="TDD Home">
          <TddLogo variant="light" />
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {isStaff ? (
            <Link
              href="/admin"
              className="inline-flex h-8 items-center justify-center whitespace-nowrap border border-[#4A3522] bg-[#E4DDD0] px-2.5 text-[11px] font-bold leading-none text-[#111111] hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
            >
              {getRolePortalLabel(currentUser.roleSlug)}
            </Link>
          ) : currentUser ? (
            <Link
              href="/account"
              className="inline-flex h-8 items-center justify-center whitespace-nowrap border border-[#4A3522] bg-[#E4DDD0] px-2.5 text-[11px] font-bold leading-none text-[#111111] hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
            >
              Account
            </Link>
          ) : (
            <Link
              href="/auth/login"
              className="inline-flex h-8 items-center justify-center whitespace-nowrap border border-[#4A3522] bg-[#E4DDD0] px-2.5 text-[11px] font-bold leading-none text-[#111111] hover:bg-[#2C1E12] hover:text-[#EDE7DB]"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Open global search"
            className="inline-flex h-8 w-8 items-center justify-center gap-1.5 border border-[#4A3522] bg-[#E4DDD0] text-[11px] font-bold leading-none text-[#111111] hover:bg-[#2C1E12] hover:text-[#EDE7DB] sm:w-auto sm:px-2.5"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-8 w-8 items-center justify-center border border-[#4A3522] bg-[#E4DDD0] text-[#111111] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Navigation row */}
      <nav
        aria-label="Primary Institutional Navigation"
        className="hidden border-t border-[#4A3522]/40 bg-[#E4DDD0] lg:block"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <ul className="flex flex-wrap items-center gap-x-4 py-2">
            {navItems.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className={`whitespace-nowrap text-[12px] tracking-wide transition-colors ${
                      active
                        ? "font-bold text-[#111111] underline decoration-[#2C1E12] underline-offset-4"
                        : "text-[#3B2E22] hover:text-[#111111] hover:underline"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#4A3522] bg-[#E4DDD0] px-4 py-3 sm:px-6">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-3xl flex-col gap-2 sm:flex-row sm:items-center">
            <label htmlFor="global-search-input" className="sr-only">
              Search TDD archives, monographs, countries, and events
            </label>
            <input
              id="global-search-input"
              type="search"
              autoFocus
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search archive..."
              className="w-full border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-sm text-[#111111] placeholder-[#6E5A46] focus:outline-none"
            />
            <div className="flex gap-2 shrink-0">
              <button
                type="submit"
                className="flex-1 sm:flex-none border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 text-xs font-bold tracking-wider text-[#EDE7DB] uppercase hover:bg-[#111111]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="border border-[#4A3522] bg-[#EDE7DB] px-3 py-2 text-xs font-bold text-[#111111]"
              >
                Close
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#4A3522] bg-[#EDE7DB] px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-3 flex gap-2">
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search archive..."
              className="w-full border border-[#4A3522] bg-[#FAF5E8] px-3 py-2 text-sm text-[#111111]"
            />
            <button type="submit" className="border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 text-xs font-bold text-[#EDE7DB]">
              Go
            </button>
          </form>
          <ul className="divide-y divide-[#4A3522]/25">
            {navItems.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-sm font-bold text-[#111111]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
