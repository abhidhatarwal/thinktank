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
  description = "Our inaugural archival records, analytical monographs, and dispatches for this desk are presently undergoing editorial verification and preparation.",
  showSubscribeCta = true,
}: ComingSoonNoticeProps) {
  return (
    <div className="border border-[#C9BFA9] bg-[#FAF7EE] px-6 py-10 text-center sm:px-10">
      <p className="font-typewriter text-[11px] font-bold tracking-[0.22em] text-[#8E7342] uppercase">
        Archive Reserved · {section}
      </p>
      <div className="mx-auto my-3 flex max-w-[14rem] items-center justify-center gap-3 text-xs text-[#6C655B]">
        <span className="h-px flex-1 bg-[#1C1915]/25" />
        <span aria-hidden="true">❖</span>
        <span className="h-px flex-1 bg-[#1C1915]/25" />
      </div>
      <h3 className="font-serif-display text-2xl font-semibold italic text-[#101A2C] sm:text-3xl">
        {heading}
      </h3>
      <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[#3D372F]">
        {description}
      </p>
      {showSubscribeCta && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/newsletter"
            className="font-typewriter bg-[#101A2C] px-5 py-2.5 text-xs font-bold tracking-[0.14em] text-[#FAF7EE] uppercase hover:bg-[#1D2D49] transition-colors"
          >
            Request Dispatch Alerts
          </Link>
          <Link
            href="/about"
            className="font-typewriter border border-[#1C1915]/50 bg-[#FCFBF7] px-5 py-2.5 text-xs font-bold tracking-[0.14em] text-[#1C1915] uppercase hover:bg-[#EFE9DA] transition-colors"
          >
            About TDD
          </Link>
        </div>
      )}
    </div>
  );
}
