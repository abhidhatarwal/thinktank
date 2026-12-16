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
    <section className="border-b border-[#101A2C]/20 bg-[#FAF8F3]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {backHref && backLabel && (
          <Link
            href={backHref}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#747D89] hover:text-[#101A2C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {backLabel}
          </Link>
        )}
        <div className="border-l-2 border-[#B69A62] pl-4 sm:pl-5">
          <p className="font-label-meta text-[11px] font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
            {kicker}
          </p>
          <h1 className="font-serif-display mt-1.5 text-3xl font-bold tracking-tight text-[#101A2C] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
            {title}
          </h1>
          {description && (
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#4A515B] sm:text-base">
              {description}
            </p>
          )}
        </div>
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
