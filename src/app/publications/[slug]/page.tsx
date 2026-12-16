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
    <div className="bg-[#FCFBF7] text-[#1C1915]">
      <section className="border-b-2 border-[#1C1915] bg-[#FAF7EE] py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 text-center">
            <p className="font-serif-display text-[11px] font-semibold tracking-[0.34em] text-[#1C1915]/80 uppercase">
              Reports and Returns · Publication Folio
            </p>
            <div className="mx-auto mt-2 w-40 border-t border-[#1C1915]/50" />
          </div>

          <Link href="/publications" className="font-typewriter inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#6C655B] uppercase hover:text-[#101A2C]">
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Publication Library
          </Link>

          <div className="font-typewriter mt-5 flex flex-wrap gap-3 text-xs text-[#6C655B]">
            <span className="border border-[#8E7342] bg-[#F4EFE4] px-2.5 py-0.5 font-bold text-[#101A2C] uppercase">
              {pub.categoryName}
            </span>
            <span>{pub.publicationYear}</span>
            {pub.pageCount && <span>· {pub.pageCount} Pages</span>}
            {pub.doi && <span>· DOI: {pub.doi}</span>}
          </div>
          <h1 className="font-serif-display mt-4 text-3xl font-semibold text-[#101A2C] sm:text-4xl lg:text-[2.75rem]">
            {pub.title}
          </h1>
          {pub.subtitle && (
            <p className="font-serif-display mt-2 text-lg italic text-[#3D372F]">{pub.subtitle}</p>
          )}
          <p className="font-serif-display mt-4 text-base italic text-[#8E7342] font-medium">
            Compiled and Edited by {pub.authorName}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold text-[#101A2C] border-b border-[#C9BFA9] pb-2">
              Abstract
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#24201B]">{pub.abstract}</p>
          </div>

          {pub.keywords.length > 0 && (
            <div>
              <h3 className="font-typewriter text-xs font-bold tracking-wider text-[#6C655B] uppercase">
                Subject Index Terms
              </h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {pub.keywords.map((kw) => (
                  <span key={kw} className="font-typewriter border border-[#C9BFA9] bg-[#FAF7EE] px-3 py-1 text-xs text-[#101A2C]">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="border border-[#C9BFA9] bg-[#FAF7EE] p-6 space-y-4">
            <h2 className="font-serif-display text-xl font-semibold text-[#101A2C]">Bibliographic Citations</h2>
            {pub.citationApa && (
              <div>
                <p className="font-typewriter text-[11px] font-bold text-[#8E7342] uppercase">APA</p>
                <p className="font-typewriter mt-1 text-xs leading-relaxed text-[#24201B]">{pub.citationApa}</p>
              </div>
            )}
            {pub.citationChicago && (
              <div>
                <p className="font-typewriter text-[11px] font-bold text-[#8E7342] uppercase">Chicago</p>
                <p className="font-typewriter mt-1 text-xs leading-relaxed text-[#24201B]">{pub.citationChicago}</p>
              </div>
            )}
            {pub.citationMla && (
              <div>
                <p className="font-typewriter text-[11px] font-bold text-[#8E7342] uppercase">MLA</p>
                <p className="font-typewriter mt-1 text-xs leading-relaxed text-[#24201B]">{pub.citationMla}</p>
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="border-t-2 border-[#101A2C] border-x border-b border-x-[#C9BFA9] border-b-[#C9BFA9] bg-[#F4EFE4] p-6">
            <p className="font-typewriter text-xs font-bold tracking-wider text-[#101A2C] uppercase">
              Library Access Card
            </p>
            <p className="font-typewriter mt-2 text-xs text-[#3D372F]">
              Published: {formatInstitutionalDate(pub.publishedAt || pub.createdAt)}
            </p>
            <p className="font-typewriter mt-1 text-xs text-[#3D372F]">Recorded Downloads: {pub.downloadCount}</p>
            <a
              href={`/api/publications/${pub.id}/download`}
              className="font-typewriter mt-5 flex w-full items-center justify-center gap-2 bg-[#101A2C] px-4 py-3 text-xs font-bold tracking-wider text-[#FAF7EE] uppercase hover:bg-[#1E2E4A]"
            >
              <Download className="h-4 w-4 text-[#B69A62]" /> Download Full PDF
            </a>
          </div>
        </aside>
      </section>
    </div>
  );
}
