import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Database, Eye, Globe2, ShieldAlert } from "lucide-react";
import { DatasetChart } from "@/components/intelligence/DatasetChart";
import { ResearchAssistantWidget } from "@/components/intelligence/ResearchAssistantWidget";
import { ComingSoonNotice } from "@/components/ui/ComingSoonNotice";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
import {
  listCountryProfiles,
  listDatasets,
  listIntelligenceEntries,
  listRegions,
  listTimelines,
} from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "TDD Intelligence Desk",
  description:
    "Lawful public-source intelligence analysis, Global Situation Monitor, Country Profiles, Regional Hubs, Timelines, Datasets, and OSINT research.",
};

export const dynamic = "force-dynamic";

function verificationBadge(status: string) {
  switch (status) {
    case "verified_public_record":
      return { label: "Verified Public Record", cls: "bg-[#2C1E12] text-white" };
    case "corroborated_osint":
      return { label: "Corroborated OSINT", cls: "bg-[#2C1E12] text-[#F6F1E3]" };
    case "developing_unverified":
      return { label: "Developing / Unverified", cls: "bg-amber-100 text-amber-900 border border-amber-300" };
    default:
      return { label: "Archived Record", cls: "bg-slate-100 text-slate-800" };
  }
}

export default async function IntelligenceDeskPage() {
  const [situationEntries, osintEntries, countries, regions, datasets, timelines] = await Promise.all([
    listIntelligenceEntries({ entryType: "situation_monitor" }),
    listIntelligenceEntries({ entryType: "osint_research" }),
    listCountryProfiles(),
    listRegions(),
    listDatasets(),
    listTimelines(),
  ]);

  return (
    <div className="bg-[#F6F1E3] text-[#111111]">
      <EditorialPageHeader
        kicker="Data & Open-Source Analysis"
        title="TDD Intelligence Desk"
        description="Presenting lawful, publicly documented developments, regional dossiers, open-source corroboration, and empirical datasets with transparent methodology and confidence ratings. Unverified claims are never presented as confirmed intelligence."
      >
        <div className="flex flex-wrap gap-2 text-xs">
          <a href="#monitor" className="border border-[#2C1E12] bg-[#2C1E12] px-3 py-1.5 text-white">
            Situation Monitor
          </a>
          <a href="#countries" className="border border-[#8A7359] bg-white px-3 py-1.5 text-[#2C1E12] hover:border-[#4A3522]">
            Country Profiles
          </a>
          <a href="#regions" className="border border-[#8A7359] bg-white px-3 py-1.5 text-[#2C1E12] hover:border-[#4A3522]">
            Regional Hubs
          </a>
          <a href="#timelines" className="border border-[#8A7359] bg-white px-3 py-1.5 text-[#2C1E12] hover:border-[#4A3522]">
            Timelines
          </a>
          <a href="#datasets" className="border border-[#8A7359] bg-white px-3 py-1.5 text-[#2C1E12] hover:border-[#4A3522]">
            Data Visualisations
          </a>
          <a href="#osint" className="border border-[#8A7359] bg-white px-3 py-1.5 text-[#2C1E12] hover:border-[#4A3522]">
            OSINT Research
          </a>
        </div>
      </EditorialPageHeader>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
        {/* Research Archive Assistant */}
        <ResearchAssistantWidget />

        {/* A. Global Situation Monitor */}
        <section id="monitor">
          <div className="border-b border-[#2C1E12] pb-3">
            <p className="font-label-meta text-[11px] font-semibold tracking-widest text-[#4A3522] uppercase">
              Module A · Global Situation Monitor
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#2C1E12]">
              Monitored International Developments
            </h2>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {situationEntries.length === 0 ? (
              <div className="md:col-span-2">
                <ComingSoonNotice section="Global Situation Monitor" heading="Coming Soon" description="Monitored international dispatches and public-record briefs are forthcoming." showSubscribeCta={false} />
              </div>
            ) : situationEntries.map((entry) => {
              const badge = verificationBadge(entry.verificationStatus);
              return (
                <article key={entry.id} className="border border-[#8A7359] bg-[#F6F1E3] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className={`px-2 py-0.5 font-semibold uppercase tracking-wider ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <span className="text-[#3B2E22]">
                      {entry.countryOrRegion} · {formatInstitutionalDate(entry.occurredAt)}
                    </span>
                  </div>
                  <h3 className="font-serif-display mt-3 text-xl font-bold text-[#2C1E12]">
                    {entry.headline}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#4A3522]">Subject: {entry.subject}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#3B2E22]">
                    {entry.analyticalContext}
                  </p>
                  {entry.sources.length > 0 && (
                    <p className="mt-4 border-t border-[#8A7359] pt-3 text-xs text-[#3B2E22]">
                      Source: {entry.sources.map((s) => s.sourceName).join("; ")}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        {/* B. Country Profiles */}
        <section id="countries">
          <div className="border-b border-[#2C1E12] pb-3">
            <p className="font-label-meta text-[11px] font-semibold tracking-widest text-[#4A3522] uppercase">
              Module B · Country Profiles
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#2C1E12]">
              Strategic Country Dossiers
            </h2>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {countries.length === 0 ? (
              <div className="sm:col-span-2 lg:col-span-3">
                <ComingSoonNotice section="Country Profiles" heading="Coming Soon" description="Country strategic dossiers are under editorial preparation." showSubscribeCta={false} />
              </div>
            ) : countries.map((country) => (
              <Link
                key={country.id}
                href={`/intelligence/countries/${country.slug}`}
                className="group border border-[#8A7359] bg-white p-6 hover:border-[#2C1E12] transition-colors"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-label-meta font-semibold tracking-widest text-[#4A3522] uppercase">
                    {country.regionName || "Global"} · {country.isoCode}
                  </span>
                  {country.isDemonstration && (
                    <span className="bg-[#ECE2CC] px-2 py-0.5 text-[10px] text-[#3B2E22]">Demo Dossier</span>
                  )}
                </div>
                <h3 className="font-serif-display mt-2 text-2xl font-bold text-[#2C1E12] group-hover:text-[#4A3522]">
                  {country.name}
                </h3>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#3B2E22]">{country.overview}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2C1E12]">
                  Open Country Dossier <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* C. Regional Analysis Hubs */}
        <section id="regions">
          <div className="border-b border-[#2C1E12] pb-3">
            <p className="font-label-meta text-[11px] font-semibold tracking-widest text-[#4A3522] uppercase">
              Module C · Regional Analysis
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#2C1E12]">
              Nine Regional Hubs
            </h2>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {regions.map((region) => (
              <Link
                key={region.id}
                href={`/intelligence/regions/${region.slug}`}
                className="border border-[#8A7359] bg-[#F6F1E3] p-5 hover:border-[#4A3522]"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-display text-lg font-bold text-[#2C1E12]">{region.name}</h3>
                  <Globe2 className="h-4 w-4 text-[#4A3522]" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#3B2E22]">{region.summary}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* D. Timeline & Events */}
        <section id="timelines">
          <div className="border-b border-[#2C1E12] pb-3">
            <p className="font-label-meta text-[11px] font-semibold tracking-widest text-[#4A3522] uppercase">
              Module D · Chronological Timelines
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#2C1E12]">
              Historical &amp; Contemporary Developments
            </h2>
          </div>
          <div className="mt-6 space-y-6">
            {timelines.length === 0 ? (
              <ComingSoonNotice section="Chronological Timelines" heading="Coming Soon" description="Structured historical and contemporary timelines are forthcoming." showSubscribeCta={false} />
            ) : timelines.map((tl) => (
              <div key={tl.id} className="border border-[#8A7359] bg-[#F6F1E3] p-6">
                <h3 className="font-serif-display text-xl font-bold text-[#2C1E12]">{tl.title}</h3>
                <p className="mt-1 text-xs text-[#3B2E22]">{tl.description}</p>
                <ol className="mt-6 space-y-4 border-l-2 border-[#4A3522] pl-5">
                  {tl.events.map((ev) => (
                    <li key={ev.id} className="relative">
                      <span className="font-label-meta text-xs font-bold text-[#4A3522]">{ev.eventDateLabel}</span>
                      <h4 className="font-serif-display text-base font-bold text-[#2C1E12]">{ev.title}</h4>
                      <p className="mt-1 text-xs leading-relaxed text-[#3B2E22]">{ev.summary}</p>
                      {ev.sourceCitation && (
                        <p className="mt-1 text-[11px] italic text-[#3B2E22]">Source: {ev.sourceCitation}</p>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>

        {/* E. Data Visualisation & Datasets */}
        <section id="datasets">
          <div className="border-b border-[#2C1E12] pb-3">
            <p className="font-label-meta text-[11px] font-semibold tracking-widest text-[#4A3522] uppercase">
              Module E · Data Visualisation
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#2C1E12]">
              Empirical Datasets &amp; Comparative Charts
            </h2>
          </div>
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            {datasets.length === 0 ? (
              <div className="lg:col-span-2">
                <ComingSoonNotice section="Empirical Datasets" heading="Coming Soon" description="Verified public datasets and comparative visualisations are forthcoming." showSubscribeCta={false} />
              </div>
            ) : datasets.map((ds) => (
              <div key={ds.id} className="min-w-0 border border-[#8A7359] bg-white p-6">
                <div className="flex items-center justify-between text-xs text-[#3B2E22]">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#4A3522] uppercase">
                    <Database className="h-3.5 w-3.5" /> {ds.category}
                  </span>
                  <span>{ds.lastUpdatedLabel}</span>
                </div>
                <h3 className="font-serif-display mt-2 text-xl font-bold text-[#2C1E12]">{ds.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#3B2E22]">{ds.description}</p>

                <div className="mt-5">
                  <DatasetChart dataset={ds} />
                </div>

                <div className="mt-5 space-y-2 border-t border-[#8A7359] pt-4 text-xs text-[#3B2E22]">
                  <p><strong className="text-[#2C1E12]">Coverage:</strong> {ds.coveragePeriod}</p>
                  <p><strong className="text-[#2C1E12]">Methodology:</strong> {ds.methodology}</p>
                  <p><strong className="text-[#2C1E12]">Limitations:</strong> {ds.limitations}</p>
                  {ds.sources.length > 0 && (
                    <p>
                      <strong className="text-[#2C1E12]">Sources:</strong>{" "}
                      {ds.sources.map((s) => `${s.sourceTitle} (${s.publisher})`).join("; ")}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* F. OSINT Research */}
        <section id="osint">
          <div className="border-b border-[#2C1E12] pb-3">
            <p className="font-label-meta text-[11px] font-semibold tracking-widest text-[#4A3522] uppercase">
              Module F · OSINT Research
            </p>
            <h2 className="font-serif-display mt-1 text-2xl font-bold text-[#2C1E12]">
              Lawful Open-Source Verification
            </h2>
          </div>

          <div className="mt-4 flex items-start gap-3 border border-[#8A7359] bg-[#ECE2CC] p-4 text-xs text-[#2C1E12]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#4A3522]" />
            <p>
              All OSINT briefs use strictly lawful, publicly accessible records, satellite imagery, and public infrastructure filings. Every brief explicitly documents verification methodology and confidence levels.
            </p>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {osintEntries.length === 0 ? (
              <div className="md:col-span-2">
                <ComingSoonNotice section="OSINT Research" heading="Coming Soon" description="Lawful open-source verification briefs are forthcoming." showSubscribeCta={false} />
              </div>
            ) : osintEntries.map((entry) => (
              <article key={entry.id} className="border border-[#8A7359] bg-white p-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#2C1E12]">
                    <Eye className="h-3.5 w-3.5 text-[#4A3522]" />
                    Confidence: {entry.confidenceAssessment}
                  </span>
                  <span className="text-[#3B2E22]">{entry.countryOrRegion}</span>
                </div>
                <h3 className="font-serif-display mt-2 text-lg font-bold text-[#2C1E12]">{entry.headline}</h3>
                <p className="mt-2 text-sm text-[#3B2E22]">{entry.analyticalContext}</p>
                {entry.verificationMethodology && (
                  <p className="mt-3 flex items-start gap-2 bg-[#F6F1E3] p-3 text-xs text-[#111111]">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4A3522]" />
                    <span><strong>Methodology:</strong> {entry.verificationMethodology}</span>
                  </p>
                )}
                {entry.geolocationNote && (
                  <p className="mt-2 text-[11px] text-[#3B2E22]">Public Location Reference: {entry.geolocationNote}</p>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
