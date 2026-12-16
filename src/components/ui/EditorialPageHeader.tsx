import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface EditorialPageHeaderProps {
  kicker: string;
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  children?: React.ReactNode;
}

export function EditorialPageHeader({
  kicker,
  title,
  description,
  backHref,
  backLabel,
  children,
}: EditorialPageHeaderProps) {
  return (
    <section className="border-b border-[#1C1915]/25 bg-[#FAF7EE]">
      <div className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8">
        {/* 1854 Printed Running Sheet Header */}
        <div className="mb-7 text-center">
          <p className="font-serif-display text-[11px] font-semibold tracking-[0.34em] text-[#1C1915]/75 uppercase">
            Thuggee and Dacoity.
          </p>
          <div className="mx-auto mt-2 w-40 border-t border-[#1C1915]/45" />
        </div>

        {backHref && backLabel && (
          <Link
            href={backHref}
            className="font-typewriter mb-4 inline-flex items-center gap-1.5 text-xs tracking-wider text-[#6C655B] uppercase hover:text-[#101A2C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {backLabel}
          </Link>
        )}

        <div className="border-l-2 border-[#8E7342] pl-4 sm:pl-6">
          <p className="font-typewriter text-[11px] font-bold tracking-[0.2em] text-[#8E7342] uppercase">
            Record Series · {kicker}
          </p>
          <h1 className="font-serif-display mt-2 text-3xl font-semibold tracking-wide text-[#101A2C] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
            {title}
          </h1>
          {description && (
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#38332C] sm:text-lg">
              {description}
            </p>
          )}
        </div>
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
