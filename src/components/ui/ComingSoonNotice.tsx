import React from "react";
import Link from "next/link";

interface ComingSoonNoticeProps {
  section?: string;
  heading?: string;
  description?: string;
  showSubscribeCta?: boolean;
}

export function ComingSoonNotice({
  section = "Forthcoming Release",
  heading = "Coming Soon",
  description = "Our inaugural research papers, dispatches, and analytical briefings for this desk are currently undergoing editorial preparation and review.",
  showSubscribeCta = true,
}: ComingSoonNoticeProps) {
  return (
    <div className="border-t-2 border-[#101A2C] border-b border-x border-x-[#E2DDD2] border-b-[#E2DDD2] bg-[#FAF8F3] px-6 py-10 sm:px-8">
      <p className="font-label-meta text-[11px] font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
        {section}
      </p>
      <h3 className="font-serif-display mt-2 text-2xl font-bold text-[#101A2C]">
        {heading}
      </h3>
      <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#4A515B]">
        {description}
      </p>
      {showSubscribeCta && (
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/newsletter"
            className="bg-[#101A2C] px-5 py-2.5 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#1C2C49] transition-colors"
          >
            Subscribe for Release Alerts
          </Link>
          <Link
            href="/about"
            className="border border-[#101A2C] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#101A2C] uppercase hover:bg-white transition-colors"
          >
            About TDD
          </Link>
        </div>
      )}
    </div>
  );
}
