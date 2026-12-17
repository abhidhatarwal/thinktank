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
  const borderInk = isMono ? "currentColor" : isDarkBg ? "#D8C9AD" : "#2C1E12";
  const textPrimary = isMono ? "currentColor" : isDarkBg ? "#F6F1E3" : "#111111";
  const logoSrc = src || "/tdd-mark.png";

  return (
    <span className={`font-typewriter inline-flex min-w-0 items-center gap-2.5 ${className}`}>
      <img
        src={logoSrc}
        alt="TDD Emblem"
        width={compact ? 54 : 44}
        height={compact ? 42 : 34}
        className={`shrink-0 border object-cover ${
          compact ? "h-[42px] w-[54px]" : "h-[34px] w-[44px]"
        } ${isMono ? "grayscale contrast-125" : ""}`}
        style={{ borderColor: borderInk }}
      />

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
