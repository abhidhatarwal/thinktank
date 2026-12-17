import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { ComingSoonNotice } from "@/components/ui/ComingSoonNotice";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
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
    <div className="bg-[#EDE7DB] text-[#111111]">
      <EditorialPageHeader
        kicker="TDD Research Programme"
        title={area.name}
        description={area.overview}
        backHref="/research"
        backLabel="Back to Research Archive"
      >
        {area.keyQuestions.length > 0 && (
          <div className="border-t border-[#8A7359] pt-4">
            <p className="text-[11px] font-semibold tracking-widest text-[#4A3522] uppercase">
              Core Analytical Questions
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-[#3B2E22]">
              {area.keyQuestions.map((q, idx) => (
                <li key={idx}>• {q}</li>
              ))}
            </ul>
          </div>
        )}
      </EditorialPageHeader>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8 space-y-10">
            <div>
              <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12] border-b border-[#2C1E12] pb-2">
                Published Analysis
              </h2>
              {articlesRes.items.length === 0 ? (
                <div className="mt-5">
                  <ComingSoonNotice
                    section={area.name}
                    heading="Coming Soon"
                    description="Research analyses and working papers for this programme are currently in preparation."
                    showSubscribeCta={false}
                  />
                </div>
              ) : (
                <div className="mt-4 divide-y divide-[#8A7359]">
                  {articlesRes.items.map((a) => (
                    <article key={a.id} className="py-5">
                      <span className="text-[11px] font-semibold text-[#4A3522] uppercase">{a.categoryName}</span>
                      <Link href={`/research/${a.slug}`} className="block mt-1">
                        <h3 className="font-serif-display text-xl font-bold text-[#2C1E12] hover:text-[#4A3522]">
                          {a.title}
                        </h3>
                      </Link>
                      <p className="mt-2 text-sm text-[#3B2E22]">{a.abstract}</p>
                      <p className="mt-2 text-xs text-[#3B2E22]">
                        {a.authorName} · {formatInstitutionalDate(a.publishedAt || a.createdAt)}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {publications.length > 0 && (
              <div>
                <h2 className="font-serif-display text-2xl font-bold text-[#2C1E12] border-b border-[#2C1E12] pb-2">
                  Related Publications
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {publications.map((p) => (
                    <div key={p.id} className="border border-[#8A7359] bg-[#EDE7DB] p-5">
                      <span className="text-[11px] font-semibold text-[#4A3522] uppercase">{p.categoryName}</span>
                      <Link href={`/publications/${p.slug}`} className="block mt-1">
                        <h3 className="font-serif-display text-base font-bold text-[#2C1E12] hover:text-[#4A3522]">
                          {p.title}
                        </h3>
                      </Link>
                      <Link
                        href={`/publications/${p.slug}`}
                        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#2C1E12]"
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
            <div className="border border-[#8A7359] bg-[#EDE7DB] p-5">
              <h2 className="font-serif-display text-lg font-bold text-[#2C1E12]">All Programmes</h2>
              <ul className="mt-3 space-y-2 text-xs">
                {allAreas.map((other) => (
                  <li key={other.id}>
                    <Link
                      href={`/research/areas/${other.slug}`}
                      className={`block py-1 ${
                        other.slug === area.slug ? "font-bold text-[#4A3522]" : "text-[#2C1E12] hover:text-[#4A3522]"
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
