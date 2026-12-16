"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Menu, Search, ShieldCheck, X } from "lucide-react";
import type { NavigationItem, ResearchArea, UserProfile } from "@/lib/types";
import { TddLogo } from "../ui/TddLogo";

interface SiteHeaderProps {
  navItems: NavigationItem[];
  researchAreas: ResearchArea[];
  currentUser: UserProfile | null;
}

export function SiteHeader({ navItems, researchAreas, currentUser }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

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
    <header className="sticky top-0 z-40 border-b border-[#C9BFA9] bg-[#FAF7EE]/95 backdrop-blur-sm">
      {/* Institutional utility bar */}
      <div className="border-b border-[#253147] bg-[#101A2C] text-[#F4EFE4]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-[10.5px] sm:text-[11px] tracking-[0.16em] uppercase sm:px-6 lg:px-8">
          <span className="font-typewriter min-w-0 truncate text-[#F4EFE4]/85">
            <span className="sm:hidden">TDD · Research Library</span>
            <span className="hidden sm:inline">Records &amp; Independent Strategic Library · Est. Archival Tradition</span>
          </span>
          <div className="flex shrink-0 items-center">
            {isStaff ? (
              <Link
                href="/admin"
                className="font-typewriter inline-flex items-center gap-1.5 whitespace-nowrap border border-[#B69A62]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#F4EFE4] hover:bg-[#B69A62] hover:text-[#101A2C] transition-colors"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#B69A62]" />
                Admin Console
              </Link>
            ) : currentUser ? (
              <Link
                href="/account"
                className="font-typewriter whitespace-nowrap border border-[#B69A62]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#F4EFE4] hover:bg-[#B69A62] hover:text-[#101A2C] transition-colors"
              >
                Reader Account
              </Link>
            ) : (
              <Link
                href="/auth/login"
                className="font-typewriter whitespace-nowrap border border-[#B69A62]/60 px-2.5 py-0.5 text-[10px] font-bold text-[#F4EFE4] hover:bg-[#B69A62] hover:text-[#101A2C] transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main brand & action row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 lg:px-8">
        <Link href="/" className="min-w-0 shrink focus:outline-none" aria-label="TDD Home">
          <TddLogo variant="light" />
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Open global search"
            className="font-typewriter inline-flex items-center gap-2 border border-[#B9AE97] bg-[#FCFBF7] px-2.5 py-2 text-xs font-bold text-[#1C1915] hover:border-[#101A2C] hover:bg-[#F0EAD9] transition-colors sm:px-3"
          >
            <Search className="h-4 w-4 text-[#101A2C]" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <Link
            href="/newsletter"
            className="font-typewriter whitespace-nowrap bg-[#101A2C] px-3 py-2 text-[11px] font-bold tracking-[0.14em] text-[#FAF7EE] uppercase border border-[#101A2C] hover:bg-[#1A2A44] transition-colors sm:px-4 sm:text-xs"
          >
            Subscribe
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center border border-[#B9AE97] bg-[#FCFBF7] p-2 text-[#101A2C] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Desktop 10-item primary navigation */}
      <nav
        aria-label="Primary Institutional Navigation"
        className="hidden border-t border-[#D8CEBA] bg-[#F3EDE0] lg:block"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <ul className="flex flex-wrap items-center gap-x-0.5 xl:gap-x-1">
            {navItems.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname?.startsWith(item.href);
              const isResearch = item.href === "/research";
              const isIntel = item.href === "/intelligence";
              const hasMenu = isResearch || isIntel;

              return (
                <li
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => hasMenu && setOpenDropdown(item.id)}
                  onMouseLeave={() => hasMenu && setOpenDropdown(null)}
                >
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 whitespace-nowrap px-2 py-2.5 text-[13.5px] xl:px-2.5 xl:text-[14px] font-medium tracking-wide transition-colors border-b-2 ${
                      active
                        ? "border-[#101A2C] text-[#101A2C] font-semibold"
                        : "border-transparent text-[#2B2620]/85 hover:text-[#101A2C] hover:border-[#8E7342]/70"
                    }`}
                  >
                    {item.label}
                    {hasMenu && <ChevronDown className="h-3.5 w-3.5 text-[#6C655B]" />}
                  </Link>

                  {isResearch && openDropdown === item.id && (
                    <div className="absolute left-0 top-full z-50 w-80 border border-[#DFD8CA] bg-white p-3 shadow-lg">
                      <p className="font-label-meta px-2 pb-2 text-[10px] font-semibold tracking-widest text-[#747D89] uppercase border-b border-[#ECE7DC]">
                        Research Programmes
                      </p>
                      <div className="mt-2 grid gap-1">
                        {researchAreas.slice(0, 6).map((area) => (
                          <Link
                            key={area.id}
                            href={`/research/areas/${area.slug}`}
                            onClick={() => setOpenDropdown(null)}
                            className="block px-2 py-1.5 text-xs text-[#101A2C] hover:bg-[#F4F0E7]"
                          >
                            {area.name}
                          </Link>
                        ))}
                        <Link
                          href="/research"
                          onClick={() => setOpenDropdown(null)}
                          className="mt-1 border-t border-[#ECE7DC] px-2 pt-2 text-xs font-semibold text-[#101A2C] hover:text-[#B69A62]"
                        >
                          All Research &amp; Analysis →
                        </Link>
                      </div>
                    </div>
                  )}

                  {isIntel && openDropdown === item.id && (
                    <div className="absolute left-0 top-full z-50 w-72 border border-[#DFD8CA] bg-white p-3 shadow-lg">
                      <p className="font-label-meta px-2 pb-2 text-[10px] font-semibold tracking-widest text-[#747D89] uppercase border-b border-[#ECE7DC]">
                        TDD Intelligence Desk
                      </p>
                      <div className="mt-2 grid gap-1">
                        <Link href="/intelligence" onClick={() => setOpenDropdown(null)} className="block px-2 py-1.5 text-xs text-[#101A2C] hover:bg-[#F4F0E7]">
                          Global Situation Monitor
                        </Link>
                        <Link href="/intelligence#countries" onClick={() => setOpenDropdown(null)} className="block px-2 py-1.5 text-xs text-[#101A2C] hover:bg-[#F4F0E7]">
                          Country Profiles
                        </Link>
                        <Link href="/intelligence#regions" onClick={() => setOpenDropdown(null)} className="block px-2 py-1.5 text-xs text-[#101A2C] hover:bg-[#F4F0E7]">
                          Regional Analysis Hubs
                        </Link>
                        <Link href="/intelligence#datasets" onClick={() => setOpenDropdown(null)} className="block px-2 py-1.5 text-xs text-[#101A2C] hover:bg-[#F4F0E7]">
                          Data Visualisations &amp; Datasets
                        </Link>
                        <Link href="/intelligence#osint" onClick={() => setOpenDropdown(null)} className="block px-2 py-1.5 text-xs text-[#101A2C] hover:bg-[#F4F0E7]">
                          OSINT Research &amp; Methodology
                        </Link>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E4DFD4] bg-[#F4F0E7] px-4 py-4 sm:px-6 lg:px-8">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-4xl flex-col gap-2 sm:flex-row sm:items-center">
            <label htmlFor="global-search-input" className="sr-only">
              Search TDD research, publications, countries, contributors, and events
            </label>
            <input
              id="global-search-input"
              type="search"
              autoFocus
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles, research papers, countries, topics..."
              className="w-full border border-[#C9C1B2] bg-white px-4 py-2.5 text-sm text-[#17191D] focus:border-[#101A2C] focus:outline-none"
            />
            <div className="flex gap-2 shrink-0">
              <button
                type="submit"
                className="flex-1 sm:flex-none bg-[#101A2C] px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#1A2A44]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="border border-[#C9C1B2] bg-white px-3 py-2.5 text-xs text-[#17191D]"
              >
                Close
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E4DFD4] bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="mb-4 flex gap-2">
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search TDD..."
              className="w-full border border-[#D8D1C5] px-3 py-2 text-sm"
            />
            <button type="submit" className="bg-[#101A2C] px-4 py-2 text-xs font-semibold text-white">
              Go
            </button>
          </form>
          <ul className="grid gap-1">
            {navItems.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block border-b border-[#F1EDE4] py-2.5 text-sm font-medium text-[#101A2C]"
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
