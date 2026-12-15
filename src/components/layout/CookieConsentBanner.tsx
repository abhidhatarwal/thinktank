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
      className="no-print fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl border border-[#B69A62] bg-[#101A2C] p-5 text-white shadow-2xl"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs leading-relaxed text-[#E7E2D8]">
          <p className="font-semibold text-[#B69A62] uppercase tracking-wider">Privacy &amp; Cookie Notice</p>
          <p className="mt-1">
            TDD uses essential session cookies for security and optional aggregated analytics. Read our{" "}
            <Link href="/cookie-policy" className="underline decoration-[#B69A62]">
              Cookie Policy
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="underline decoration-[#B69A62]">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => accept("essential")}
            className="border border-[#747D89] px-3 py-2 text-xs font-medium text-[#F4F0E7] hover:border-white"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => accept("all")}
            className="bg-[#B69A62] px-4 py-2 text-xs font-semibold text-[#101A2C] hover:bg-[#C6AC76]"
          >
            Accept All
          </button>
        </div>
      </div>
    </div>
  );
}
