import React from "react";
import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import { TddLogo } from "../ui/TddLogo";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  return (
    <footer className="border-t-2 border-[#B69A62] bg-[#101A2C] text-[#F4F0E7]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Brand block */}
          <div className="lg:col-span-4">
            <TddLogo variant="dark" />
            <p className="mt-5 text-sm leading-relaxed text-[#D8D3C8]">
              {settings.footerDescription}
            </p>
            <p className="mt-4 text-xs text-[#9AA3AE]">
              {settings.institutionalSummary}
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-xs">
              {settings.socialLinkedin && (
                <a href={settings.socialLinkedin} target="_blank" rel="noopener noreferrer" className="border border-[#2A3A58] px-3 py-1.5 text-[#F4F0E7] hover:border-[#B69A62]">
                  LinkedIn
                </a>
              )}
              {settings.socialX && (
                <a href={settings.socialX} target="_blank" rel="noopener noreferrer" className="border border-[#2A3A58] px-3 py-1.5 text-[#F4F0E7] hover:border-[#B69A62]">
                  X
                </a>
              )}
              {settings.socialInstagram && (
                <a href={settings.socialInstagram} target="_blank" rel="noopener noreferrer" className="border border-[#2A3A58] px-3 py-1.5 text-[#F4F0E7] hover:border-[#B69A62]">
                  Instagram
                </a>
              )}
              {settings.socialYoutube && (
                <a href={settings.socialYoutube} target="_blank" rel="noopener noreferrer" className="border border-[#2A3A58] px-3 py-1.5 text-[#F4F0E7] hover:border-[#B69A62]">
                  YouTube
                </a>
              )}
            </div>
          </div>

          {/* Research */}
          <div className="lg:col-span-2">
            <h3 className="font-typewriter text-[11px] font-bold tracking-[0.18em] text-[#B69A62] uppercase">
              Catalogue · I
            </h3>
            <p className="font-serif-display mt-0.5 text-sm font-semibold text-white">Research</p>
            <ul className="mt-3 space-y-2 text-sm text-[#D8D3C8]">
              <li><Link href="/research" className="hover:text-white">All Analysis</Link></li>
              <li><Link href="/geopolitics" className="hover:text-white">Geopolitics</Link></li>
              <li><Link href="/strategic-affairs" className="hover:text-white">Strategic Affairs</Link></li>
              <li><Link href="/intelligence" className="hover:text-white">Intelligence Desk</Link></li>
              <li><Link href="/research/areas/global-economics-trade" className="hover:text-white">Economics &amp; Trade</Link></li>
              <li><Link href="/research/areas/technology-cyber-policy" className="hover:text-white">Technology Policy</Link></li>
            </ul>
          </div>

          {/* Publications */}
          <div className="lg:col-span-2">
            <h3 className="font-typewriter text-[11px] font-bold tracking-[0.18em] text-[#B69A62] uppercase">
              Catalogue · II
            </h3>
            <p className="font-serif-display mt-0.5 text-sm font-semibold text-white">Publications</p>
            <ul className="mt-3 space-y-2 text-sm text-[#D8D3C8]">
              <li><Link href="/publications" className="hover:text-white">Publication Library</Link></li>
              <li><Link href="/publications?category=research-papers" className="hover:text-white">Research Papers</Link></li>
              <li><Link href="/publications?category=policy-briefs" className="hover:text-white">Policy Briefs</Link></li>
              <li><Link href="/publications?category=white-papers" className="hover:text-white">White Papers</Link></li>
              <li><Link href="/publications?category=special-reports" className="hover:text-white">Special Reports</Link></li>
              <li><Link href="/rss.xml" className="hover:text-white">RSS Feed</Link></li>
            </ul>
          </div>

          {/* Institution */}
          <div className="lg:col-span-2">
            <h3 className="font-typewriter text-[11px] font-bold tracking-[0.18em] text-[#B69A62] uppercase">
              Catalogue · III
            </h3>
            <p className="font-serif-display mt-0.5 text-sm font-semibold text-white">Institution</p>
            <ul className="mt-3 space-y-2 text-sm text-[#D8D3C8]">
              <li><Link href="/about" className="hover:text-white">About TDD</Link></li>
              <li><Link href="/contributors" className="hover:text-white">Contributors</Link></li>
              <li><Link href="/events" className="hover:text-white">Events &amp; Dialogues</Link></li>
              <li><Link href="/search" className="hover:text-white">Search Archive</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact &amp; Enquiries</Link></li>
              <li><Link href="/admin" className="hover:text-white">Editorial Portal</Link></li>
            </ul>
          </div>

          {/* Contact & Briefings */}
          <div className="lg:col-span-2">
            <h3 className="font-typewriter text-[11px] font-bold tracking-[0.18em] text-[#B69A62] uppercase">
              Registry
            </h3>
            <p className="font-serif-display mt-0.5 text-sm font-semibold text-white">Briefings &amp; Contact</p>
            <p className="mt-3 text-sm text-[#D8D3C8]">
              General: <a href={`mailto:${settings.contactEmail}`} className="underline decoration-[#B69A62]">{settings.contactEmail}</a>
            </p>
            {settings.pressEmail && (
              <p className="mt-2 text-sm text-[#D8D3C8]">
                Media: <a href={`mailto:${settings.pressEmail}`} className="underline decoration-[#B69A62]">{settings.pressEmail}</a>
              </p>
            )}
            <Link
              href="/newsletter"
              className="mt-5 inline-block border border-[#B69A62] px-4 py-2 text-xs font-semibold tracking-wider text-[#F4F0E7] uppercase hover:bg-[#B69A62] hover:text-[#101A2C] transition-colors"
            >
              Subscribe to Briefings
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#23324D] pt-6 text-xs text-[#9AA3AE] sm:flex-row sm:items-center">
          <p className="font-typewriter text-[11px]">
            PUBLISHED FOR PUBLIC INQUIRY · © {new Date().getFullYear()} {settings.siteTitle} ({settings.siteAbbreviation}). {settings.tagline}
          </p>
          <div className="flex flex-wrap gap-5">
            <Link href="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms-of-use" className="hover:text-white">Terms of Use</Link>
            <Link href="/cookie-policy" className="hover:text-white">Cookie Policy</Link>
            <Link href="/editorial-policy" className="hover:text-white">Editorial Policy</Link>
            <Link href="/disclaimer" className="hover:text-white">Disclaimer</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
