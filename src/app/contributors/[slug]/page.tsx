import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getContributorBySlug, listPublicPublications, listPublishedArticles } from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const contributor = await getContributorBySlug(slug);
  if (!contributor) return { title: "Contributor Not Found" };
  return { title: contributor.fullName, description: contributor.positionSummary };
}

export default async function ContributorProfilePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const contributor = await getContributorBySlug(slug);
  if (!contributor) notFound();

  const [articlesRes, pubs] = await Promise.all([
    listPublishedArticles({ contributorSlug: contributor.slug, limit: 20 }),
    listPublicPublications(),
  ]);
  const authoredPubs = pubs.filter((p) => p.contributorId === contributor.id);

  return (
    <div className="bg-[#FCFBF7] text-[#1C1915]">
      <section className="border-b-2 border-[#1C1915] bg-[#FAF7EE] py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 text-center">
            <p className="font-serif-display text-[11px] font-semibold tracking-[0.34em] text-[#1C1915]/80 uppercase">
              Thuggee and Dacoity · Fellow Record
            </p>
            <div className="mx-auto mt-2 w-40 border-t border-[#1C1915]/50" />
          </div>

          <Link href="/contributors" className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#6C655B] uppercase hover:text-[#101A2C]">
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Contributor Directory
          </Link>
          <div className="font-typewriter mt-5 flex flex-wrap items-center gap-3 text-xs">
            <span className="border border-[#8E7342] bg-[#F4EFE4] px-2.5 py-0.5 font-bold text-[#101A2C] uppercase">
              {contributor.roleTitle}
            </span>
            {contributor.isDemonstration && (
              <span className="border border-[#C9BFA9] px-2.5 py-0.5 text-[#6C655B]">
                Demonstration Profile
              </span>
            )}
          </div>
          <h1 className="font-serif-display mt-3 text-3xl font-semibold text-[#101A2C] sm:text-4xl">
            {contributor.fullName}
          </h1>
          <p className="font-serif-display mt-2 text-lg italic text-[#3D372F]">{contributor.positionSummary}</p>
          <div className="font-typewriter mt-4 flex flex-wrap gap-4 text-xs">
            {contributor.linkedinUrl && (
              <a href={contributor.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#8E7342] hover:underline">
                LinkedIn <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {contributor.websiteUrl && (
              <a href={contributor.websiteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#8E7342] hover:underline">
                Personal Website <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <section>
            <h2 className="font-serif-display text-2xl font-bold text-[#101A2C]">Biography</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#17191D]">{contributor.biography}</p>
          </section>

          {contributor.academicQualifications && (
            <section className="border-t border-[#ECE7DC] pt-6">
              <h2 className="font-serif-display text-xl font-bold text-[#101A2C]">Academic Qualifications</h2>
              <p className="mt-2 text-sm text-[#4A515B]">{contributor.academicQualifications}</p>
            </section>
          )}

          {contributor.professionalExperience && (
            <section className="border-t border-[#ECE7DC] pt-6">
              <h2 className="font-serif-display text-xl font-bold text-[#101A2C]">Professional Experience</h2>
              <p className="mt-2 text-sm text-[#4A515B]">{contributor.professionalExperience}</p>
            </section>
          )}

          <section className="border-t border-[#ECE7DC] pt-6">
            <h2 className="font-serif-display text-2xl font-bold text-[#101A2C]">Published Articles</h2>
            {articlesRes.items.length === 0 ? (
              <p className="mt-2 text-sm text-[#747D89]">No published articles currently linked to this profile.</p>
            ) : (
              <div className="mt-4 divide-y divide-[#E5DFD3]">
                {articlesRes.items.map((a) => (
                  <div key={a.id} className="py-4">
                    <Link href={`/research/${a.slug}`} className="font-serif-display text-lg font-bold text-[#101A2C] hover:text-[#B69A62]">
                      {a.title}
                    </Link>
                    <p className="mt-1 text-xs text-[#747D89]">
                      {a.categoryName} · {formatInstitutionalDate(a.publishedAt || a.createdAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {authoredPubs.length > 0 && (
            <section className="border-t border-[#ECE7DC] pt-6">
              <h2 className="font-serif-display text-2xl font-bold text-[#101A2C]">Publications</h2>
              <div className="mt-4 space-y-3">
                {authoredPubs.map((p) => (
                  <Link key={p.id} href={`/publications/${p.slug}`} className="block border border-[#DFD8CA] bg-[#FAF8F3] p-4 hover:border-[#B69A62]">
                    <span className="text-[11px] font-semibold text-[#B69A62] uppercase">{p.categoryName}</span>
                    <h3 className="font-serif-display mt-1 text-base font-bold text-[#101A2C]">{p.title}</h3>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="lg:col-span-4">
          <div className="border border-[#DFD8CA] bg-[#FAF8F3] p-5">
            <h3 className="font-serif-display text-lg font-bold text-[#101A2C]">Areas of Expertise</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {contributor.researchInterests.map((ri) => (
                <span key={ri} className="border border-[#D8D1C5] bg-white px-2.5 py-1 text-xs text-[#101A2C]">
                  {ri}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
