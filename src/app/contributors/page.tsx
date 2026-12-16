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
    <div className="bg-[#F6F1E3] text-[#111111]">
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
              <article key={c.id} className="flex flex-col justify-between border border-[#8A7359] bg-[#F6F1E3] p-6">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-label-meta font-semibold tracking-wider text-[#4A3522] uppercase">
                      {c.roleTitle}
                    </span>
                    {c.isDemonstration && (
                      <span className="border border-[#8A7359] bg-white px-2 py-0.5 text-[10px] text-[#3B2E22]">
                        Demonstration
                      </span>
                    )}
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#2C1E12] text-sm font-bold text-[#F6F1E3]">
                      {c.fullName
                        .split(" ")
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join("")}
                    </div>
                    <div className="min-w-0">
                      <Link href={`/contributors/${c.slug}`}>
                        <h2 className="font-serif-display text-lg font-bold text-[#2C1E12] hover:text-[#4A3522]">
                          {c.fullName}
                        </h2>
                      </Link>
                      <p className="text-xs text-[#3B2E22]">{c.positionSummary}</p>
                    </div>
                  </div>
                  <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-[#3B2E22]">{c.biography}</p>
                  {c.researchInterests.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {c.researchInterests.slice(0, 3).map((interest) => (
                        <span key={interest} className="border border-[#8A7359] bg-white px-2 py-0.5 text-[11px] text-[#2C1E12]">
                          {interest}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 border-t border-[#8A7359] pt-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#3B2E22]">
                    <UserCheck className="h-3.5 w-3.5 text-[#4A3522]" /> Active Contributor
                  </span>
                  <Link
                    href={`/contributors/${c.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2C1E12] hover:text-[#4A3522]"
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
