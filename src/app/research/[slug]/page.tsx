import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { ArticleInteractiveTools } from "@/components/research/ArticleInteractiveTools";
import { extractTocFromMarkdown, renderSafeMarkdownHtml } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import {
  getContributorBySlug,
  getPublishedArticleBySlug,
  incrementArticleView,
  listContributors,
  listPublishedArticles,
  listSavedArticleIds,
} from "@/lib/services/repository";
import { formatInstitutionalDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) return { title: "Article Not Found" };

  return {
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.abstract,
    keywords: article.seoKeywords,
    alternates: article.canonicalUrl ? { canonical: article.canonicalUrl } : undefined,
    robots: article.isIndexable ? undefined : { index: false, follow: false },
    openGraph: {
      title: article.seoTitle || article.title,
      description: article.seoDescription || article.abstract,
      type: "article",
      publishedTime: article.publishedAt || article.createdAt,
      images: article.coverImageUrl ? [{ url: article.coverImageUrl }] : undefined,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) notFound();

  await incrementArticleView(article.id, article.categorySlug);

  const [session, allArticlesRes, contributors] = await Promise.all([
    getCurrentSession(),
    listPublishedArticles({ limit: 20 }),
    listContributors(),
  ]);

  const savedIds = session ? await listSavedArticleIds(session.user.id) : [];
  const contributor = contributors.find((c) => c.id === article.contributorId) ?? null;
  if (contributor) await getContributorBySlug(contributor.slug);

  const related = allArticlesRes.items
    .filter((a) => a.id !== article.id && (a.categoryId === article.categoryId || a.researchAreaId === article.researchAreaId))
    .slice(0, 3);

  const mostRead = [...allArticlesRes.items]
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 4);

  const toc = extractTocFromMarkdown(article.bodyMarkdown);
  const bodyHtml = renderSafeMarkdownHtml(article.bodyMarkdown);
  const pubYear = new Date(article.publishedAt || article.createdAt).getFullYear();

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "ScholarlyArticle",
    headline: article.title,
    description: article.abstract,
    datePublished: article.publishedAt || article.createdAt,
    dateModified: article.updatedAt,
    author: { "@type": "Person", name: article.authorName || "TDD Research Desk" },
    publisher: { "@type": "Organization", name: "Thuggee and Dacoity Department (TDD)" },
    mainEntityOfPage: `${baseUrl}/research/${article.slug}`,
  };

  return (
    <article className="bg-[#FCFBF7] text-[#1C1915]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* 1854 Printed Archival Dispatch Sheet Header */}
      <header className="border-b-2 border-[#1C1915] bg-[#FAF7EE] py-10 sm:py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 text-center">
            <p className="font-serif-display text-[11px] font-semibold tracking-[0.34em] text-[#1C1915]/80 uppercase">
              Thuggee and Dacoity.
            </p>
            <div className="mx-auto mt-2 w-40 border-t border-[#1C1915]/50" />
            <p className="font-typewriter mt-2 text-[10.5px] font-bold tracking-[0.2em] text-[#6C655B] uppercase">
              Archive Record · {article.articleType} · {article.categoryName}
            </p>
          </div>

          <Link
            href="/research"
            className="font-typewriter no-print inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#6C655B] uppercase hover:text-[#101A2C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Research Library
          </Link>

          <h1 className="font-serif-display mt-5 text-3xl font-semibold leading-tight text-[#101A2C] sm:text-4xl lg:text-[2.95rem]">
            {article.title}
          </h1>
          {article.subtitle && (
            <p className="mt-3 max-w-3xl font-serif-display text-xl italic leading-relaxed text-[#3D372F]">
              {article.subtitle}
            </p>
          )}

          {/* Traditional 1854 Correspondence Attribution Block */}
          <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-y border-[#C9BFA9] py-4 text-sm text-[#2B2620]">
            <div className="space-y-0.5">
              <p>
                <span className="font-typewriter text-[11px] uppercase text-[#6C655B]">From </span>
                <span className="font-semibold text-[#101A2C]">
                  {contributor ? (
                    <Link href={`/contributors/${contributor.slug}`} className="underline decoration-[#8E7342]/60 underline-offset-4 hover:text-[#8E7342]">
                      {article.authorName}
                    </Link>
                  ) : (
                    article.authorName
                  )}
                </span>
              </p>
              {article.authorRoleTitle && (
                <p className="font-serif-display italic text-[#5B544B] pl-10">{article.authorRoleTitle}</p>
              )}
              <p>
                <span className="font-typewriter text-[11px] uppercase text-[#6C655B]">To </span>
                <span>The Public Reading Room</span>
              </p>
            </div>
            <div className="sm:text-right font-serif-display italic text-[#4A433A]">
              <p>Dated {formatInstitutionalDate(article.publishedAt || article.createdAt)}</p>
              <p className="font-typewriter not-italic text-[11px] text-[#6C655B] mt-0.5">
                Amended {formatInstitutionalDate(article.updatedAt)} · {article.readingTimeMinutes} min reading
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left Sticky TOC & Tools */}
          <aside className="min-w-0 lg:col-span-3 space-y-6">
            {toc.length > 0 && (
              <nav aria-label="Table of Contents" className="no-print border border-[#C9BFA9] bg-[#FAF7EE] p-5">
                <p className="font-typewriter text-[11px] font-bold tracking-[0.18em] text-[#8E7342] uppercase">
                  Index of Sections
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  {toc.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                      <a href={`#${h.id}`} className="text-[#101A2C] hover:text-[#8E7342]">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <ArticleInteractiveTools
              articleId={article.id}
              articleTitle={article.title}
              authorName={article.authorName || "TDD Research Desk"}
              year={pubYear}
              initiallySaved={savedIds.includes(article.id)}
              isSignedIn={Boolean(session)}
            />
          </aside>

          {/* Article Body */}
          <div className="min-w-0 lg:col-span-6">
            {article.coverImageUrl && (
              <figure className="mb-8 border border-[#C9BFA9]">
                <img
                  src={article.coverImageUrl}
                  alt={article.coverImageAlt || article.title}
                  className="w-full object-cover"
                />
                {(article.coverImageCaption || article.coverImageCredit) && (
                  <figcaption className="font-typewriter bg-[#FAF7EE] px-4 py-2 text-[11px] text-[#6C655B]">
                    {article.coverImageCaption}{" "}
                    {article.coverImageCredit && <span className="italic">({article.coverImageCredit})</span>}
                  </figcaption>
                )}
              </figure>
            )}

            <div className="mb-8 border-l-2 border-[#8E7342] bg-[#F4EFE4] p-5">
              <p className="font-typewriter text-[10.5px] font-bold tracking-[0.18em] text-[#101A2C] uppercase">
                Executive Abstract
              </p>
              <p className="mt-2 text-base leading-relaxed text-[#24201B]">{article.abstract}</p>
            </div>

            <div
              className="tdd-prose"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />

            {/* Footnotes styled after 1854 Printed Sheet */}
            {article.footnotes.length > 0 && (
              <section className="mt-10 border-t border-[#1C1915]/50 pt-5">
                <div className="mb-3 w-24 border-t border-[#1C1915]" />
                <h2 className="font-typewriter text-xs font-bold tracking-[0.18em] text-[#101A2C] uppercase">
                  Footnotes &amp; Source Notes
                </h2>
                <ol className="mt-3 space-y-2 text-sm leading-relaxed text-[#3D372F]">
                  {article.footnotes.map((fn) => (
                    <li key={fn.id}>
                      <span className="font-typewriter text-xs font-bold text-[#101A2C]">[{fn.id}]</span>{" "}
                      {fn.text}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Bibliography */}
            {article.bibliography.length > 0 && (
              <section className="mt-8 border-t border-[#D5CCB9] pt-6">
                <h2 className="font-serif-display text-xl font-semibold text-[#101A2C]">
                  References &amp; Bibliography
                </h2>
                <ul className="mt-3 list-disc pl-5 space-y-1.5 text-sm text-[#3D372F]">
                  {article.bibliography.map((ref, idx) => (
                    <li key={idx}>{ref}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Author Box */}
            {contributor && (
              <section className="mt-10 border border-[#C9BFA9] bg-[#FAF7EE] p-6">
                <p className="font-typewriter text-[10.5px] font-bold tracking-[0.18em] text-[#8E7342] uppercase">
                  Compiler &amp; Author Record
                </p>
                <h3 className="font-serif-display mt-1 text-xl font-semibold text-[#101A2C]">
                  <Link href={`/contributors/${contributor.slug}`} className="hover:text-[#8E7342]">
                    {contributor.fullName}
                  </Link>
                </h3>
                <p className="font-serif-display text-sm italic text-[#6C655B]">
                  {contributor.positionSummary}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#38332C]">{contributor.biography}</p>
              </section>
            )}
          </div>

          {/* Right Sidebar: Related & Most Read */}
          <aside className="no-print lg:col-span-3 space-y-6">
            {related.length > 0 && (
              <div className="border border-[#C9BFA9] bg-[#FAF7EE] p-5">
                <h2 className="font-typewriter text-xs font-bold tracking-[0.16em] text-[#101A2C] uppercase border-b border-[#D5CCB9] pb-2">
                  Related Records
                </h2>
                <div className="mt-4 space-y-4">
                  {related.map((r) => (
                    <Link key={r.id} href={`/research/${r.slug}`} className="block group">
                      <span className="font-typewriter text-[10px] font-bold tracking-wider text-[#8E7342] uppercase">
                        {r.categoryName}
                      </span>
                      <p className="font-serif-display mt-0.5 text-base font-semibold text-[#101A2C] group-hover:text-[#8E7342]">
                        {r.title}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="border border-[#C9BFA9] bg-[#FAF7EE] p-5">
              <h2 className="font-typewriter text-xs font-bold tracking-[0.16em] text-[#101A2C] uppercase border-b border-[#D5CCB9] pb-2">
                Most-Consulted
              </h2>
              <div className="mt-4 space-y-3">
                {mostRead.map((m, idx) => (
                  <Link key={m.id} href={`/research/${m.slug}`} className="flex items-start gap-2.5 group">
                    <span className="font-typewriter text-xs font-bold text-[#8E7342]">
                      0{idx + 1}
                    </span>
                    <span className="font-serif-display text-sm font-medium text-[#101A2C] group-hover:text-[#8E7342]">
                      {m.title}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
