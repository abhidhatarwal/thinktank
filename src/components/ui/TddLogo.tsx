/* eslint-disable @next/next/no-img-element */
import React from "react";

interface TddLogoProps {
  variant?: "light" | "dark" | "monochrome";
  compact?: boolean;
  className?: string;
  src?: string;
}

export function TddLogo({
  variant = "light",
  compact = false,
  className = "",
  src,
}: TddLogoProps) {
  const isDarkBg = variant === "dark";
  const isMono = variant === "monochrome";
  const textPrimary = isMono ? "currentColor" : isDarkBg ? "#EDE7DB" : "#111111";
  const logoSrc = src || "/tdd-mark.png";

  return (
    <span className={`font-typewriter flex min-w-0 items-center gap-2.5 ${className}`}>
      <span
        className={`flex shrink-0 items-center justify-center ${
          isDarkBg ? "bg-[#EDE7DB] px-2 py-1" : ""
        }`}
      >
        <img
          src={logoSrc}
          alt="TDD Emblem"
          width={compact ? 48 : 54}
          height={compact ? 33 : 37}
          className={`block shrink-0 object-contain ${
            compact ? "h-8 w-auto" : "h-8 sm:h-10 w-auto"
          } ${isMono ? "grayscale contrast-125" : ""}`}
        />
      </span>

      {!compact && (
        <span
          className="inline-flex items-center pt-[2px] text-[10px] leading-tight font-bold tracking-[0.06em] uppercase sm:text-sm sm:leading-none md:text-base sm:tracking-[0.08em]"
          style={{ color: textPrimary }}
        >
          Thuggee and Dacoity Department
        </span>
      )}
    </span>
  );
}
