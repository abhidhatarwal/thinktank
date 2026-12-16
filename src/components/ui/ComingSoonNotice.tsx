import React from "react";

interface ComingSoonNoticeProps {
  section?: string;
  heading?: string;
  description?: string;
  showSubscribeCta?: boolean;
}

export function ComingSoonNotice({
  heading = "Coming Soon",
  description = "Forthcoming records will be published here.",
}: ComingSoonNoticeProps) {
  return (
    <div className="font-typewriter border border-[#4A3522]/60 bg-[#ECE2CC] px-6 py-7 text-center">
      <h3 className="text-base font-bold text-[#111111] uppercase tracking-wider">
        {heading}
      </h3>
      {description && (
        <p className="mx-auto mt-1.5 max-w-lg text-xs text-[#3B2E22]">
          {description}
        </p>
      )}
    </div>
  );
}
