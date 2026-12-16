import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import {
  getRegionBySlug,
  listCountryProfiles,
  listIntelligenceEntries,
  listRegions,
} from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const region = await getRegionBySlug(slug);
  if (!region) return { title: "Region Not Found" };
  return { title: `${region.name} — Regional Hub`, description: region.summary };
}

export default async function RegionHubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const region = await getRegionBySlug(slug);
  if (!region) notFound();

  const [countries, entries, allRegions] = await Promise.all([
    listCountryProfiles(),
    listIntelligenceEntries({ regionId: region.id }),
    listRegions(),
  ]);

  const regionalCountries = countries.filter((c) => c.regionId === region.id);

  return (
    <div className="bg-[#F6F1E3] text-[#111111]">
      <section className="border-b-2 border-[#111111] bg-[#F6F1E3] py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 text-center">
            <p className="font-serif-display text-[11px] font-semibold tracking-[0.34em] text-[#111111]/80 uppercase">
              Thuggee and Dacoity · Regional Dossier
            </p>
            <div className="mx-auto mt-2 w-40 border-t border-[#111111]/50" />
          </div>
          <Link href="/intelligence#regions" className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#3B2E22] uppercase hover:text-[#2C1E12]">
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Intelligence Desk
          </Link>
          <p className="font-typewriter mt-4 text-xs font-bold tracking-[0.2em] text-[#4A3522] uppercase">
            Regional Analysis Hub
          </p>
          <h1 className="font-serif-display mt-2 text-3xl font-semibold text-[#2C1E12] sm:text-4xl">{region.name}</h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#3B2E22]">{region.summary}</p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          {region.strategicSignificance && (
            <div className="border-l-4 border-[#4A3522] bg-[#ECE2CC] p-5">
              <h2 className="font-serif-display text-lg font-bold text-[#2C1E12]">Strategic Significance</h2>
              <p className="mt-2 text-sm text-[#111111]">{region.strategicSignificance}</p>
            </div>
          )}

          {region.keyDynamics.length > 0 && (
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12]">Key Regional Dynamics</h2>
              <ul className="mt-3 list-disc pl-5 space-y-1.5 text-sm text-[#111111]">
                {region.keyDynamics.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12] border-b border-[#8A7359] pb-2">
              Regional Monitoring Briefs
            </h2>
            {entries.length === 0 ? (
              <p className="mt-4 text-sm text-[#3B2E22]">No monitoring briefs currently assigned to {region.name}.</p>
            ) : (
              <div className="mt-4 space-y-4">
                {entries.map((e) => (
                  <div key={e.id} className="border border-[#8A7359] bg-[#F6F1E3] p-5">
                    <span className="text-[11px] font-semibold text-[#4A3522] uppercase">{e.subject}</span>
                    <h3 className="font-serif-display mt-1 text-lg font-bold text-[#2C1E12]">{e.headline}</h3>
                    <p className="mt-2 text-sm text-[#3B2E22]">{e.analyticalContext}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          {regionalCountries.length > 0 && (
            <div className="border border-[#8A7359] bg-[#F6F1E3] p-5">
              <h3 className="font-serif-display text-lg font-bold text-[#2C1E12]">Country Dossiers</h3>
              <ul className="mt-3 space-y-2 text-xs">
                {regionalCountries.map((c) => (
                  <li key={c.id}>
                    <Link href={`/intelligence/countries/${c.slug}`} className="font-medium text-[#2C1E12] hover:text-[#4A3522]">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="border border-[#8A7359] bg-white p-5">
            <h3 className="font-serif-display text-lg font-bold text-[#2C1E12]">All Regional Hubs</h3>
            <ul className="mt-3 space-y-1.5 text-xs">
              {allRegions.map((r) => (
                <li key={r.id}>
                  <Link href={`/intelligence/regions/${r.slug}`} className="text-[#2C1E12] hover:text-[#4A3522]">
                    {r.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
