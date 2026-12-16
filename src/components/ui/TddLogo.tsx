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
  const textTagline = isMono ? "currentColor" : isDarkBg ? "#CFC0A3" : "#4A3522";

  return (
    <span className={`font-typewriter inline-flex min-w-0 items-center gap-2.5 sm:gap-3 ${className}`}>
      <span
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center border text-xs font-bold tracking-wider sm:h-9 sm:w-9"
        style={{ borderColor: borderInk, color: textPrimary }}
        aria-hidden="true"
      >
        TDD
      </span>

      <span className="flex min-w-0 flex-col leading-tight">
        <span className="flex items-center gap-2">
          <span
            className="text-sm font-bold tracking-[0.14em] uppercase sm:text-base"
            style={{ color: textPrimary }}
          >
            TDD
          </span>
          {!compact && (
            <>
              <span
                className="hidden h-3 w-px md:inline-block"
                style={{ backgroundColor: borderInk }}
                aria-hidden="true"
              />
              <span
                className="hidden text-xs font-bold tracking-[0.12em] uppercase md:inline-block"
                style={{ color: textPrimary }}
              >
                Thuggee and Dacoity Department
              </span>
            </>
          )}
        </span>
        <span
          className="mt-0.5 truncate text-[10px] tracking-[0.12em]"
          style={{ color: textTagline }}
        >
          Insight Unveiled.
        </span>
      </span>
    </span>
  );
}
