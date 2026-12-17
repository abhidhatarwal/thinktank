"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const CONSENT_KEY = "tdd_cookie_consent_v1";

export function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  const accept = (mode: "essential" | "all") => {
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ mode, decidedAt: new Date().toISOString() }));
    } catch {
      // ignore storage errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="no-print fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl border border-[#8A7359] bg-[#2C1E12] p-5 text-[#EDE7DB]"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs leading-relaxed text-[#DCD3C4]">
          <p className="font-bold text-[#EDE7DB] uppercase tracking-wider">Privacy &amp; Cookie Notice</p>
          <p className="mt-1">
            TDD uses essential session cookies for security and optional aggregated analytics. Read our{" "}
            <Link href="/cookie-policy" className="underline">
              Cookie Policy
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => accept("essential")}
            className="border border-[#8A7359] px-3 py-2 text-xs font-bold text-[#EDE7DB] hover:bg-[#4A3522]"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => accept("all")}
            className="border border-[#EDE7DB] bg-[#EDE7DB] px-4 py-2 text-xs font-bold text-[#111111] hover:bg-[#DCD3C4]"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
