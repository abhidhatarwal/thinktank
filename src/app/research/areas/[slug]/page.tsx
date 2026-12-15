import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getResearchAreaBySlug, listPublicPublications, listPublishedArticles, listResearchAreas } from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const area = await getResearchAreaBySlug(slug);
  if (!area) return { title: "Research Area Not Found" };
  return {
    title: area.seoTitle || area.name,
    description: area.seoDescription || area.shortDescription,
  };
}

export default async function ResearchAreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const area = await getResearchAreaBySlug(slug);
  if (!area) notFound();

  const [articlesRes, publications, allAreas] = await Promise.all([
    listPublishedArticles({ researchAreaSlug: area.slug, limit: 20 }),
    listPublicPublications({ subjectSlug: area.slug }),
    listResearchAreas(),
  ]);

  return (
    <div className="bg-white">
      <section className="bg-[#101A2C] py-14 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="font-label-meta text-xs font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
            TDD Research Programme
          </p>
          <h1 className="font-serif-display mt-2 text-3xl font-bold sm:text-4xl">{area.name}</h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#E7E2D8] sm:text-base">
            {area.overview}
          </p>
          {area.keyQuestions.length > 0 && (
            <div className="mt-6 border-t border-[#243451] pt-5">
              <p className="text-[11px] font-semibold tracking-widest text-[#B69A62] uppercase">
                Core Analytical Questions
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-[#D8D3C8]">
                {area.keyQuestions.map((q, idx) => (
                  <li key={idx}>• {q}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-10">
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[#101A2C] border-b border-[#101A2C] pb-2">
                Published Analysis
              </h2>
              {articlesRes.items.length === 0 ? (
                <p className="mt-4 text-sm text-[#747D89]">No published articles assigned to this programme yet.</p>
              ) : (
                <div className="mt-4 divide-y divide-[#E5DFD3]">
                  {articlesRes.items.map((a) => (
                    <article key={a.id} className="py-5">
                      <span className="text-[11px] font-semibold text-[#B69A62] uppercase">{a.categoryName}</span>
                      <Link href={`/research/${a.slug}`} className="block mt-1">
                        <h3 className="font-serif-display text-xl font-bold text-[#101A2C] hover:text-[#B69A62]">
                          {a.title}
                        </h3>
                      </Link>
                      <p className="mt-2 text-sm text-[#4A515B]">{a.abstract}</p>
                      <p className="mt-2 text-xs text-[#747D89]">
                        {a.authorName} · {formatInstitutionalDate(a.publishedAt || a.createdAt)}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {publications.length > 0 && (
              <div>
                <h2 className="font-serif-display text-2xl font-bold text-[#101A2C] border-b border-[#101A2C] pb-2">
                  Related Publications
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {publications.map((p) => (
                    <div key={p.id} className="border border-[#DFD8CA] bg-[#FAF8F3] p-5">
                      <span className="text-[11px] font-semibold text-[#B69A62] uppercase">{p.categoryName}</span>
                      <Link href={`/publications/${p.slug}`} className="block mt-1">
                        <h3 className="font-serif-display text-base font-bold text-[#101A2C] hover:text-[#B69A62]">
                          {p.title}
                        </h3>
                      </Link>
                      <Link
                        href={`/publications/${p.slug}`}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#101A2C]"
                      >
                        View Paper <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="border border-[#DFD8CA] bg-[#FAF8F3] p-5">
              <h2 className="font-serif-display text-lg font-bold text-[#101A2C]">All Programmes</h2>
              <ul className="mt-3 space-y-2 text-xs">
                {allAreas.map((other) => (
                  <li key={other.id}>
                    <Link
                      href={`/research/areas/${other.slug}`}
                      className={`block py-1 ${
                        other.slug === area.slug ? "font-bold text-[#B69A62]" : "text-[#101A2C] hover:text-[#B69A62]"
                      }`}
                    >
                      {other.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
