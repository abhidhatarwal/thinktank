"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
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
    <header className="sticky top-0 z-40 border-b border-[#2C1E12] bg-[#F6F1E3]">
      {/* Dark brown archival utility bar */}
      <div className="bg-[#2C1E12] text-[#F6F1E3]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-1.5 text-[10.5px] tracking-wider uppercase sm:px-6">
          <span className="min-w-0 truncate text-[#E5D9BF]">
            <span className="sm:hidden">TDD · ARCHIVAL LIBRARY</span>
            <span className="hidden sm:inline">THUGGEE AND DACOITY · FACTUAL ARCHIVE &amp; LIBRARY</span>
          </span>
          <div className="flex shrink-0 items-center">
            {isStaff ? (
              <Link
                href="/admin"
                className="whitespace-nowrap border border-[#8A7359] px-2 py-0.5 text-[10px] font-bold text-[#F6F1E3] hover:bg-[#F6F1E3] hover:text-[#111111]"
              >
                Admin Console
              </Link>
            ) : currentUser ? (
              <Link
                href="/account"
                className="whitespace-nowrap border border-[#8A7359] px-2 py-0.5 text-[10px] font-bold text-[#F6F1E3] hover:bg-[#F6F1E3] hover:text-[#111111]"
              >
                Account
              </Link>
            ) : (
              <Link
                href="/auth/login"
                className="whitespace-nowrap border border-[#8A7359] px-2 py-0.5 text-[10px] font-bold text-[#F6F1E3] hover:bg-[#F6F1E3] hover:text-[#111111]"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main nameplate row */}
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <Link href="/" className="min-w-0 shrink focus:outline-none" aria-label="TDD Home">
          <TddLogo variant="light" />
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Open global search"
            className="inline-flex items-center gap-1.5 border border-[#4A3522] bg-[#ECE2CC] px-2.5 py-1.5 text-xs font-bold text-[#111111] hover:bg-[#2C1E12] hover:text-[#F6F1E3]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <Link
            href="/newsletter"
            className="whitespace-nowrap border border-[#2C1E12] bg-[#2C1E12] px-2.5 py-1.5 text-[11px] font-bold tracking-wider text-[#F6F1E3] uppercase hover:bg-[#111111] sm:px-3"
          >
            Subscribe
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center border border-[#4A3522] bg-[#ECE2CC] p-1.5 text-[#111111] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Simple vintage library navigation ledger */}
      <nav
        aria-label="Primary Institutional Navigation"
        className="hidden border-t border-[#4A3522]/40 bg-[#ECE2CC] lg:block"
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
        <div className="border-t border-[#4A3522] bg-[#ECE2CC] px-4 py-3 sm:px-6">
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
              placeholder="Search archive catalogue..."
              className="w-full border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-sm text-[#111111] placeholder-[#6E5A46] focus:outline-none"
            />
            <div className="flex gap-2 shrink-0">
              <button
                type="submit"
                className="flex-1 sm:flex-none border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 text-xs font-bold tracking-wider text-[#F6F1E3] uppercase hover:bg-[#111111]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="border border-[#4A3522] bg-[#F6F1E3] px-3 py-2 text-xs font-bold text-[#111111]"
              >
                Close
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#4A3522] bg-[#F6F1E3] px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-3 flex gap-2">
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search archive..."
              className="w-full border border-[#4A3522] bg-[#FAF5E8] px-3 py-2 text-sm text-[#111111]"
            />
            <button type="submit" className="border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 text-xs font-bold text-[#F6F1E3]">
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
