import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Download } from "lucide-react";
import { getPublicationBySlug } from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const pub = await getPublicationBySlug(slug);
  if (!pub) return { title: "Publication Not Found" };
  return {
    title: pub.seoTitle || pub.title,
    description: pub.seoDescription || pub.abstract,
  };
}

export default async function PublicationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pub = await getPublicationBySlug(slug);
  if (!pub) notFound();

  return (
    <div className="bg-[#F6F1E3] text-[#111111]">
      <section className="border-b-2 border-[#111111] bg-[#F6F1E3] py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 text-center">
            <p className="font-serif-display text-[11px] font-semibold tracking-[0.34em] text-[#111111]/80 uppercase">
              Reports and Returns · Publication Folio
            </p>
            <div className="mx-auto mt-2 w-40 border-t border-[#111111]/50" />
          </div>

          <Link href="/publications" className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#3B2E22] uppercase hover:text-[#2C1E12]">
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Publication Library
          </Link>

          <div className="font-typewriter mt-5 flex flex-wrap gap-3 text-xs text-[#3B2E22]">
            <span className="border border-[#4A3522] bg-[#ECE2CC] px-2.5 py-0.5 font-bold text-[#2C1E12] uppercase">
              {pub.categoryName}
            </span>
            <span>{pub.publicationYear}</span>
            {pub.pageCount && <span>· {pub.pageCount} Pages</span>}
            {pub.doi && <span>· DOI: {pub.doi}</span>}
          </div>
          <h1 className="font-serif-display mt-4 text-3xl font-semibold text-[#2C1E12] sm:text-4xl lg:text-[2.75rem]">
            {pub.title}
          </h1>
          {pub.subtitle && (
            <p className="font-serif-display mt-2 text-lg italic text-[#3B2E22]">{pub.subtitle}</p>
          )}
          <p className="font-serif-display mt-4 text-base italic text-[#4A3522] font-medium">
            Compiled and Edited by {pub.authorName}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#2C1E12] border-b border-[#8A7359] pb-2">
              Abstract
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#24201B]">{pub.abstract}</p>
          </div>

          {pub.keywords.length > 0 && (
            <div>
              <h3 className="font-typewriter text-xs font-bold tracking-wider text-[#3B2E22] uppercase">
                Subject Index Terms
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {pub.keywords.map((kw) => (
                  <span key={kw} className="font-typewriter border border-[#8A7359] bg-[#F6F1E3] px-3 py-1 text-xs text-[#2C1E12]">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="border border-[#8A7359] bg-[#F6F1E3] p-6 space-y-4">
            <h2 className="font-serif-display text-xl font-semibold text-[#2C1E12]">Bibliographic Citations</h2>
            {pub.citationApa && (
              <div>
                <p className="font-typewriter text-[11px] font-bold text-[#4A3522] uppercase">APA</p>
                <p className="font-typewriter mt-1 text-xs leading-relaxed text-[#24201B]">{pub.citationApa}</p>
              </div>
            )}
            {pub.citationChicago && (
              <div>
                <p className="font-typewriter text-[11px] font-bold text-[#4A3522] uppercase">Chicago</p>
                <p className="font-typewriter mt-1 text-xs leading-relaxed text-[#24201B]">{pub.citationChicago}</p>
              </div>
            )}
            {pub.citationMla && (
              <div>
                <p className="font-typewriter text-[11px] font-bold text-[#4A3522] uppercase">MLA</p>
                <p className="font-typewriter mt-1 text-xs leading-relaxed text-[#24201B]">{pub.citationMla}</p>
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="border-t-2 border-[#2C1E12] border-x border-b border-x-[#8A7359] border-b-[#8A7359] bg-[#ECE2CC] p-6">
            <p className="font-typewriter text-xs font-bold tracking-wider text-[#2C1E12] uppercase">
              Library Access Card
            </p>
            <p className="font-typewriter mt-2 text-xs text-[#3B2E22]">
              Published: {formatInstitutionalDate(pub.publishedAt || pub.createdAt)}
            </p>
            <p className="font-typewriter mt-1 text-xs text-[#3B2E22]">Recorded Downloads: {pub.downloadCount}</p>
            <a
              href={`/api/publications/${pub.id}/download`}
              className="font-typewriter mt-5 flex w-full items-center justify-center gap-2 bg-[#2C1E12] px-4 py-3 text-xs font-bold tracking-wider text-[#F6F1E3] uppercase hover:bg-[#111111]"
            >
              <Download className="h-4 w-4 text-[#4A3522]" /> Download Full PDF
            </a>
          </div>
        </aside>
      </section>
    </div>
  );
}
