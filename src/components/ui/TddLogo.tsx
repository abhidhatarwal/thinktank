import React from "react";

interface TddLogoProps {
  variant?: "light" | "dark" | "monochrome";
  compact?: boolean;
  className?: string;
}

export function TddLogo({ variant = "light", compact = false, className = "" }: TddLogoProps) {
  const isDarkBg = variant === "dark";
  const isMono = variant === "monochrome";
  const borderInk = isMono ? "currentColor" : isDarkBg ? "#D8C9AD" : "#2C1E12";
  const textPrimary = isMono ? "currentColor" : isDarkBg ? "#F6F1E3" : "#111111";

  return (
    <span className={`font-typewriter inline-flex min-w-0 items-center gap-2.5 ${className}`}>
      <span
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center border text-[11px] font-bold tracking-wider"
        style={{ borderColor: borderInk, color: textPrimary }}
        aria-hidden="true"
      >
        TDD
      </span>

      {!compact && (
        <span
          className="hidden truncate text-xs font-bold tracking-[0.1em] uppercase md:inline-block"
          style={{ color: textPrimary }}
        >
          Thuggee and Dacoity Department
        </span>
      )}
    </span>
  );
}
