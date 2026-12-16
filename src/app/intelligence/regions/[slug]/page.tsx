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
    <div className="bg-[#FCFBF7] text-[#1C1915]">
      <section className="border-b-2 border-[#1C1915] bg-[#FAF7EE] py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 text-center">
            <p className="font-serif-display text-[11px] font-semibold tracking-[0.34em] text-[#1C1915]/80 uppercase">
              Thuggee and Dacoity · Regional Dossier
            </p>
            <div className="mx-auto mt-2 w-40 border-t border-[#1C1915]/50" />
          </div>
          <Link href="/intelligence#regions" className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#6C655B] uppercase hover:text-[#101A2C]">
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Intelligence Desk
          </Link>
          <p className="font-typewriter mt-4 text-xs font-bold tracking-[0.2em] text-[#8E7342] uppercase">
            Regional Analysis Hub
          </p>
          <h1 className="font-serif-display mt-2 text-3xl font-semibold text-[#101A2C] sm:text-4xl">{region.name}</h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-[#38332C]">{region.summary}</p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          {region.strategicSignificance && (
            <div className="border-l-4 border-[#B69A62] bg-[#F4F0E7] p-5">
              <h2 className="font-serif-display text-lg font-bold text-[#101A2C]">Strategic Significance</h2>
              <p className="mt-2 text-sm text-[#17191D]">{region.strategicSignificance}</p>
            </div>
          )}

          {region.keyDynamics.length > 0 && (
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[#101A2C]">Key Regional Dynamics</h2>
              <ul className="mt-3 list-disc pl-5 space-y-1.5 text-sm text-[#17191D]">
                {region.keyDynamics.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#101A2C] border-b border-[#E5DFD3] pb-2">
              Regional Monitoring Briefs
            </h2>
            {entries.length === 0 ? (
              <p className="mt-4 text-sm text-[#747D89]">No monitoring briefs currently assigned to {region.name}.</p>
            ) : (
              <div className="mt-4 space-y-4">
                {entries.map((e) => (
                  <div key={e.id} className="border border-[#DFD8CA] bg-[#FAF8F3] p-5">
                    <span className="text-[11px] font-semibold text-[#B69A62] uppercase">{e.subject}</span>
                    <h3 className="font-serif-display mt-1 text-lg font-bold text-[#101A2C]">{e.headline}</h3>
                    <p className="mt-2 text-sm text-[#4A515B]">{e.analyticalContext}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          {regionalCountries.length > 0 && (
            <div className="border border-[#DFD8CA] bg-[#FAF8F3] p-5">
              <h3 className="font-serif-display text-lg font-bold text-[#101A2C]">Country Dossiers</h3>
              <ul className="mt-3 space-y-2 text-xs">
                {regionalCountries.map((c) => (
                  <li key={c.id}>
                    <Link href={`/intelligence/countries/${c.slug}`} className="font-medium text-[#101A2C] hover:text-[#B69A62]">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="border border-[#DFD8CA] bg-white p-5">
            <h3 className="font-serif-display text-lg font-bold text-[#101A2C]">All Regional Hubs</h3>
            <ul className="mt-3 space-y-1.5 text-xs">
              {allRegions.map((r) => (
                <li key={r.id}>
                  <Link href={`/intelligence/regions/${r.slug}`} className="text-[#101A2C] hover:text-[#B69A62]">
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
