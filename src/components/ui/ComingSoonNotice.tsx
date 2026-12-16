import React from "react";
import Link from "next/link";

interface ComingSoonNoticeProps {
  section?: string;
  heading?: string;
  description?: string;
  showSubscribeCta?: boolean;
}

export function ComingSoonNotice({
  section = "Archive Entry",
  heading = "Coming Soon",
  description = "Records and factual monographs for this catalogue section are presently being prepared for the library.",
  showSubscribeCta = true,
}: ComingSoonNoticeProps) {
  return (
    <div className="font-typewriter border border-[#4A3522] bg-[#ECE2CC] px-6 py-8 text-center">
      <p className="text-[11px] font-bold tracking-[0.18em] text-[#4A3522] uppercase">
        [ ARCHIVE RESERVED · {section} ]
      </p>
      <h3 className="mt-2 text-xl font-bold text-[#111111] uppercase">
        {heading}
      </h3>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#2C1E12]">
        {description}
      </p>
      {showSubscribeCta && (
        <div className="mt-5 flex flex-wrap justify-center gap-3 text-xs">
          <Link
            href="/newsletter"
            className="border border-[#2C1E12] bg-[#2C1E12] px-4 py-2 font-bold text-[#F6F1E3] uppercase hover:bg-[#111111]"
          >
            Request Release Notice
          </Link>
          <Link
            href="/about"
            className="border border-[#2C1E12] bg-[#F6F1E3] px-4 py-2 font-bold text-[#111111] uppercase hover:bg-[#E5D9BF]"
          >
            About TDD
          </Link>
        </div>
      )}
    </div>
  );
}
