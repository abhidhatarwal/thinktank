import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getCountryProfileBySlug, listCountryProfiles, listPublishedArticles } from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const country = await getCountryProfileBySlug(slug);
  if (!country) return { title: "Country Profile Not Found" };
  return {
    title: country.seoTitle || `${country.name} — Country Profile`,
    description: country.seoDescription || country.overview,
  };
}

export default async function CountryProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const country = await getCountryProfileBySlug(slug);
  if (!country) notFound();

  const [allCountries, articlesRes] = await Promise.all([
    listCountryProfiles(),
    listPublishedArticles({ limit: 30 }),
  ]);

  const relatedResearch = articlesRes.items
    .filter((a) => `${a.title} ${a.abstract} ${a.bodyMarkdown}`.toLowerCase().includes(country.name.toLowerCase()))
    .slice(0, 4);

  const sections = [
    { title: "Overview", content: country.overview },
    { title: "Political System", content: country.politicalSystem },
    { title: "Economy", content: country.economySummary },
    { title: "Foreign Relations", content: country.foreignRelations },
    { title: "Strategic Partnerships", content: country.strategicPartnerships },
    { title: "Defence Policy", content: country.defencePolicy },
    { title: "Historical Context", content: country.historicalContext },
  ];

  return (
    <div className="bg-[#F6F1E3] text-[#111111]">
      <section className="border-b-2 border-[#111111] bg-[#F6F1E3] py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 text-center">
            <p className="font-serif-display text-[11px] font-semibold tracking-[0.34em] text-[#111111]/80 uppercase">
              Thuggee and Dacoity · Country Record
            </p>
            <div className="mx-auto mt-2 w-40 border-t border-[#111111]/50" />
          </div>
          <Link href="/intelligence#countries" className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#3B2E22] uppercase hover:text-[#2C1E12]">
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Intelligence Desk
          </Link>
          <div className="font-typewriter mt-4 flex flex-wrap items-center gap-3 text-xs text-[#3B2E22]">
            <span className="border border-[#4A3522] bg-[#ECE2CC] px-2.5 py-0.5 font-bold text-[#2C1E12] uppercase">
              {country.regionName || "Country Profile"}
            </span>
            <span>ISO: {country.isoCode}</span>
            {country.capital && <span>· Capital: {country.capital}</span>}
            {country.isDemonstration && <span className="border border-[#8A7359] px-2 py-0.5">Demonstration Dossier</span>}
          </div>
          <h1 className="font-serif-display mt-3 text-3xl font-semibold text-[#2C1E12] sm:text-4xl">{country.name}</h1>
          <div className="font-typewriter mt-4 flex flex-wrap gap-6 text-xs text-[#3B2E22]">
            {country.populationEstimate && <span>Population: {country.populationEstimate}</span>}
            {country.gdpNominalEstimate && <span>Nominal GDP: {country.gdpNominalEstimate}</span>}
            <span>Reviewed: {formatInstitutionalDate(country.lastReviewedAt)}</span>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          {sections.map((sec) => (
            <section key={sec.title} className="border-b border-[#8A7359] pb-6">
              <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12]">{sec.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#111111]">{sec.content}</p>
            </section>
          ))}

          {country.majorDevelopments.length > 0 && (
            <section>
              <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12]">Major Developments</h2>
              <ul className="mt-3 list-disc pl-5 space-y-2 text-sm text-[#111111]">
                {country.majorDevelopments.map((dev, i) => (
                  <li key={i}>{dev}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="border border-[#8A7359] bg-[#F6F1E3] p-5">
            <h3 className="font-serif-display text-lg font-bold text-[#2C1E12]">Indicative Metrics</h3>
            <div className="mt-3 space-y-3 text-xs">
              {Object.entries(country.indicators).map(([k, val]) => (
                <div key={k}>
                  <div className="flex justify-between font-medium text-[#2C1E12]">
                    <span className="capitalize">{k.replace(/([A-Z])/g, " $1")}</span>
                    <span>{val}/100</span>
                  </div>
                  <div className="mt-1 h-2 bg-[#8A7359]">
                    <div className="h-2 bg-[#2C1E12]" style={{ width: `${Math.min(100, val)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {relatedResearch.length > 0 && (
            <div className="border border-[#8A7359] bg-white p-5">
              <h3 className="font-serif-display text-lg font-bold text-[#2C1E12]">Related TDD Research</h3>
              <ul className="mt-3 space-y-2.5 text-xs">
                {relatedResearch.map((a) => (
                  <li key={a.id}>
                    <Link href={`/research/${a.slug}`} className="font-medium text-[#2C1E12] hover:text-[#4A3522]">
                      {a.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="border border-[#8A7359] bg-[#F6F1E3] p-5">
            <h3 className="font-serif-display text-lg font-bold text-[#2C1E12]">Other Country Profiles</h3>
            <ul className="mt-3 space-y-1.5 text-xs">
              {allCountries.map((c) => (
                <li key={c.id}>
                  <Link href={`/intelligence/countries/${c.slug}`} className="text-[#2C1E12] hover:text-[#4A3522]">
                    {c.name}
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
