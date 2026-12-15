import React from "react";

interface TddLogoProps {
  variant?: "light" | "dark" | "monochrome";
  compact?: boolean;
  className?: string;
}

export function TddLogo({ variant = "light", compact = false, className = "" }: TddLogoProps) {
  const isDarkBg = variant === "dark";
  const isMono = variant === "monochrome";
  const strokePrimary = isMono ? "currentColor" : isDarkBg ? "#F4F0E7" : "#101A2C";
  const strokeAccent = isMono ? "currentColor" : "#B69A62";
  const textPrimary = isMono ? "currentColor" : isDarkBg ? "#FFFFFF" : "#101A2C";
  const textTagline = isMono ? "currentColor" : isDarkBg ? "#B69A62" : "#747D89";

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        className="h-9 w-9 shrink-0"
        aria-hidden="true"
      >
        <circle cx="32" cy="32" r="26" stroke={strokePrimary} strokeWidth="1.75" />
        <ellipse cx="32" cy="32" rx="13" ry="26" stroke={strokeAccent} strokeWidth="1.4" />
        <line x1="6" y1="32" x2="58" y2="32" stroke={strokePrimary} strokeWidth="1.15" strokeOpacity="0.6" />
        <path d="M16 18 C25 28, 39 28, 48 18" stroke={strokePrimary} strokeWidth="1.5" strokeLinecap="round" />
        <path d="M16 46 C25 36, 39 36, 48 46" stroke={strokePrimary} strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="32" cy="32" r="3.4" fill={strokeAccent} />
      </svg>

      <span className="flex flex-col leading-none">
        <span className="flex items-center gap-2">
          <span
            className="font-serif-display text-lg font-bold tracking-[0.2em]"
            style={{ color: textPrimary }}
          >
            TDD
          </span>
          {!compact && (
            <>
              <span
                className="hidden h-3.5 w-px sm:inline-block"
                style={{ backgroundColor: strokeAccent }}
                aria-hidden="true"
              />
              <span
                className="hidden font-serif-display text-[11px] font-semibold tracking-[0.14em] uppercase sm:inline-block"
                style={{ color: textPrimary }}
              >
                Thuggee and Dacoity Department
              </span>
            </>
          )}
        </span>
        <span
          className="font-label-meta mt-1 text-[10px] font-medium tracking-[0.22em] uppercase"
          style={{ color: textTagline }}
        >
          Insight Unveiled.
        </span>
      </span>
    </span>
  );
}
