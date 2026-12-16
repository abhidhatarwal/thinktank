import React from "react";
import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import { TddLogo } from "../ui/TddLogo";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  return (
    <footer className="border-t-2 border-[#111111] bg-[#2C1E12] text-[#F6F1E3]">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Identity */}
          <div>
            <TddLogo variant="dark" compact />
            <p className="mt-4 text-xs leading-relaxed text-[#E5D9BF]">
              {settings.siteTitle} ({settings.siteAbbreviation}). Independent factual archive &amp; reading library.
            </p>
            <p className="mt-3 text-xs text-[#CFC0A3]">
              Enquiries:{" "}
              <a href={`mailto:${settings.contactEmail}`} className="underline">
                {settings.contactEmail}
              </a>
            </p>
          </div>

          {/* Research */}
          <div>
            <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#CFC0A3] uppercase">
              Catalogue · Research
            </h3>
            <ul className="mt-3 space-y-1.5 text-xs text-[#F6F1E3]">
              <li><Link href="/research" className="hover:underline">All Records</Link></li>
              <li><Link href="/geopolitics" className="hover:underline">Geopolitics</Link></li>
              <li><Link href="/strategic-affairs" className="hover:underline">Strategic Affairs</Link></li>
              <li><Link href="/intelligence" className="hover:underline">Intelligence Desk</Link></li>
            </ul>
          </div>

          {/* Publications */}
          <div>
            <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#CFC0A3] uppercase">
              Catalogue · Volumes
            </h3>
            <ul className="mt-3 space-y-1.5 text-xs text-[#F6F1E3]">
              <li><Link href="/publications" className="hover:underline">Publication Library</Link></li>
              <li><Link href="/contributors" className="hover:underline">Contributors</Link></li>
              <li><Link href="/events" className="hover:underline">Events &amp; Dialogues</Link></li>
              <li><Link href="/search" className="hover:underline">Search Archive</Link></li>
              <li><Link href="/rss.xml" className="hover:underline">RSS Feed</Link></li>
            </ul>
          </div>

          {/* Registry */}
          <div>
            <h3 className="text-[11px] font-bold tracking-[0.16em] text-[#CFC0A3] uppercase">
              Registry &amp; Policies
            </h3>
            <ul className="mt-3 space-y-1.5 text-xs text-[#F6F1E3]">
              <li><Link href="/about" className="hover:underline">About TDD</Link></li>
              <li><Link href="/contact" className="hover:underline">Contact</Link></li>
              <li><Link href="/newsletter" className="hover:underline">Dispatch Alerts</Link></li>
              <li><Link href="/editorial-policy" className="hover:underline">Editorial Policy</Link></li>
              <li><Link href="/admin" className="hover:underline">Editorial Portal</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#4A3522] pt-5 text-[11px] text-[#CFC0A3] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.siteTitle} ({settings.siteAbbreviation}). {settings.tagline}
          </p>
          <div className="flex flex-wrap gap-4">
            <Link href="/privacy-policy" className="hover:text-white">Privacy</Link>
            <Link href="/terms-of-use" className="hover:text-white">Terms</Link>
            <Link href="/cookie-policy" className="hover:text-white">Cookies</Link>
            <Link href="/disclaimer" className="hover:text-white">Disclaimer</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
