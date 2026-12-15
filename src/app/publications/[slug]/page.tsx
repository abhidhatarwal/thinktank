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
    <div className="bg-white">
      <section className="bg-[#101A2C] py-14 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link href="/publications" className="inline-flex items-center gap-1.5 text-xs text-[#B69A62] hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Publication Library
          </Link>
          <div className="mt-5 flex flex-wrap gap-3 text-xs">
            <span className="bg-[#B69A62] px-2.5 py-1 font-semibold text-[#101A2C] uppercase">
              {pub.categoryName}
            </span>
            <span className="text-[#D8D3C8]">{pub.publicationYear}</span>
            {pub.pageCount && <span className="text-[#D8D3C8]">· {pub.pageCount} Pages</span>}
            {pub.doi && <span className="text-[#D8D3C8]">· DOI: {pub.doi}</span>}
          </div>
          <h1 className="font-serif-display mt-4 text-3xl font-bold sm:text-4xl">{pub.title}</h1>
          {pub.subtitle && <p className="mt-2 text-base text-[#D8D3C8]">{pub.subtitle}</p>}
          <p className="mt-4 text-sm text-[#B69A62] font-medium">{pub.authorName}</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <div>
            <h2 className="font-serif-display text-2xl font-bold text-[#101A2C] border-b border-[#E5DFD3] pb-2">
              Abstract
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#17191D]">{pub.abstract}</p>
          </div>

          {pub.keywords.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[#747D89] uppercase">Keywords</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {pub.keywords.map((kw) => (
                  <span key={kw} className="border border-[#DFD8CA] bg-[#FAF8F3] px-3 py-1 text-xs text-[#101A2C]">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="border border-[#DFD8CA] bg-[#FAF8F3] p-6 space-y-4">
            <h2 className="font-serif-display text-xl font-bold text-[#101A2C]">Bibliographic Citations</h2>
            {pub.citationApa && (
              <div>
                <p className="text-[11px] font-semibold text-[#B69A62] uppercase">APA</p>
                <p className="mt-1 text-xs text-[#17191D]">{pub.citationApa}</p>
              </div>
            )}
            {pub.citationChicago && (
              <div>
                <p className="text-[11px] font-semibold text-[#B69A62] uppercase">Chicago</p>
                <p className="mt-1 text-xs text-[#17191D]">{pub.citationChicago}</p>
              </div>
            )}
            {pub.citationMla && (
              <div>
                <p className="text-[11px] font-semibold text-[#B69A62] uppercase">MLA</p>
                <p className="mt-1 text-xs text-[#17191D]">{pub.citationMla}</p>
              </div>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="border border-[#101A2C] bg-[#F4F0E7] p-6">
            <p className="text-xs font-semibold tracking-wider text-[#101A2C] uppercase">Document Access</p>
            <p className="mt-2 text-xs text-[#4A515B]">
              Published: {formatInstitutionalDate(pub.publishedAt || pub.createdAt)}
            </p>
            <p className="mt-1 text-xs text-[#4A515B]">Downloads: {pub.downloadCount}</p>
            <a
              href={`/api/publications/${pub.id}/download`}
              className="mt-5 flex w-full items-center justify-center gap-2 bg-[#101A2C] px-4 py-3 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#1E2E4A]"
            >
              <Download className="h-4 w-4 text-[#B69A62]" /> Download Full PDF
            </a>
          </div>
        </aside>
      </section>
    </div>
  );
}
