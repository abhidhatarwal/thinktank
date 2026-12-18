import React from "react";
import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import { TddLogo } from "../ui/TddLogo";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  return (
    <footer className="border-t-2 border-[#111111] bg-[#2C1E12] text-[#EDE7DB]">
      <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          {/* Institutional Identity */}
          <div className="flex items-start gap-3.5 sm:items-center">
            <TddLogo variant="dark" compact src={settings.logoDarkUrl} />
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-[0.08em] text-[#EDE7DB] uppercase">
                {settings.siteTitle}
              </p>
              <p className="mt-0.5 text-xs italic text-[#CFC0A3]">
                {settings.tagline}
              </p>
              <p className="mt-1 text-[11px] text-[#CFC0A3]">
                <a href={`mailto:${settings.contactEmail}`} className="underline hover:text-[#EDE7DB]">
                  {settings.contactEmail}
                </a>
              </p>
            </div>
          </div>

          {/* Primary Institutional Actions */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dispatch-registry"
              className="inline-flex items-center justify-center border border-[#EDE7DB] bg-[#EDE7DB] px-6 py-3 text-xs font-bold tracking-[0.1em] text-[#111111] uppercase transition-colors hover:bg-[#DCD3C4]"
            >
              Dispatch Registry
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center border border-[#CFC0A3] bg-transparent px-6 py-3 text-xs font-bold tracking-[0.1em] text-[#EDE7DB] uppercase transition-colors hover:border-[#EDE7DB] hover:bg-[#4A3522]"
            >
              Contact Us
            </Link>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-[#4A3522] pt-4 text-[11px] text-[#CFC0A3] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.siteTitle} ({settings.siteAbbreviation}).
          </p>
          <div className="flex flex-wrap gap-5">
            <Link href="/privacy-policy" className="hover:text-[#EDE7DB]">
              Privacy Policy
            </Link>
            <Link href="/terms-of-use" className="hover:text-[#EDE7DB]">
              Terms of Use
            </Link>
            <Link href="/disclaimer" className="hover:text-[#EDE7DB]">
              Disclaimer
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
