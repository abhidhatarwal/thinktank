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
    <section className="border-b border-[#2C1E12] bg-[#ECE2CC]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-5 border-b border-[#4A3522]/40 pb-2 text-center">
          <p className="font-typewriter text-[11px] font-bold tracking-[0.26em] text-[#2C1E12] uppercase">
            THUGGEE AND DACOITY — ARCHIVAL RECORD
          </p>
        </div>

        {backHref && backLabel && (
          <Link
            href={backHref}
            className="font-typewriter mb-4 inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#4A3522] uppercase underline underline-offset-4 hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> {backLabel}
          </Link>
        )}

        <div className="border-l-2 border-[#2C1E12] pl-4">
          <p className="font-typewriter text-[11px] font-bold tracking-[0.18em] text-[#4A3522] uppercase">
            SECTION · {kicker}
          </p>
          <h1 className="font-typewriter mt-1.5 text-2xl font-bold tracking-tight text-[#111111] uppercase sm:text-3xl">
            {title}
          </h1>
          {description && (
            <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#111111]/85">
              {description}
            </p>
          )}
        </div>
        {children && <div className="mt-5">{children}</div>}
      </div>
    </section>
  );
}
