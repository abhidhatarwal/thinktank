import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, UserCheck } from "lucide-react";
import { ComingSoonNotice } from "@/components/ui/ComingSoonNotice";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
import { listContributors } from "@/lib/services/repository";

export const metadata: Metadata = {
  title: "Contributors & Researchers",
  description: "Directory of TDD fellows, directors, editorial board members, and guest contributors.",
};

export const dynamic = "force-dynamic";

export default async function ContributorsPage() {
  const contributors = await listContributors(false);

  return (
    <div className="bg-[#FCFBF7] text-[#1C1915]">
      <EditorialPageHeader
        kicker="Research Directory"
        title="Contributors & Researchers"
        description="Scholars, fellows, and analysts contributing independent research across TDD programmes."
      />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {contributors.length === 0 ? (
          <ComingSoonNotice
            section="Fellows & Contributors"
            heading="Coming Soon"
            description="Contributor profiles and editorial board appointments will be published here shortly."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {contributors.map((c) => (
              <article key={c.id} className="flex flex-col justify-between border border-[#DFD8CA] bg-[#FAF8F3] p-6">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-label-meta font-semibold tracking-wider text-[#B69A62] uppercase">
                      {c.roleTitle}
                    </span>
                    {c.isDemonstration && (
                      <span className="border border-[#D8D1C5] bg-white px-2 py-0.5 text-[10px] text-[#747D89]">
                        Demonstration
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#101A2C] text-sm font-bold text-[#B69A62]">
                      {c.fullName
                        .split(" ")
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join("")}
                    </div>
                    <div className="min-w-0">
                      <Link href={`/contributors/${c.slug}`}>
                        <h2 className="font-serif-display text-lg font-bold text-[#101A2C] hover:text-[#B69A62]">
                          {c.fullName}
                        </h2>
                      </Link>
                      <p className="text-xs text-[#747D89]">{c.positionSummary}</p>
                    </div>
                  </div>
                  <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-[#4A515B]">{c.biography}</p>
                  {c.researchInterests.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {c.researchInterests.slice(0, 3).map((interest) => (
                        <span key={interest} className="border border-[#E4DFD4] bg-white px-2 py-0.5 text-[11px] text-[#101A2C]">
                          {interest}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 border-t border-[#E5DFD3] pt-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#747D89]">
                    <UserCheck className="h-3.5 w-3.5 text-[#B69A62]" /> Active Contributor
                  </span>
                  <Link
                    href={`/contributors/${c.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#101A2C] hover:text-[#B69A62]"
                  >
                    Profile <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
