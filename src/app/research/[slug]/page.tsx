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
    <article className="bg-[#F6F1E3] text-[#111111]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* Minimal Vintage Archival Dispatch Sheet Header */}
      <header className="border-b-2 border-[#2C1E12] bg-[#ECE2CC] py-8 sm:py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-5 border-b border-[#4A3522]/40 pb-2 text-center">
            <p className="text-[11px] font-bold tracking-[0.26em] text-[#2C1E12] uppercase">
              THUGGEE AND DACOITY · ARCHIVE RECORD
            </p>
            <p className="mt-1 text-[10.5px] font-bold tracking-[0.16em] text-[#4A3522] uppercase">
              {article.articleType} · {article.categoryName}
            </p>
          </div>

          <Link
            href="/research"
            className="no-print inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#4A3522] uppercase underline underline-offset-4 hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Return to Research Archive
          </Link>

          <h1 className="mt-4 text-2xl font-bold leading-snug text-[#111111] sm:text-3xl">
            {article.title}
          </h1>
          {article.subtitle && (
            <p className="mt-2 max-w-3xl text-base italic leading-relaxed text-[#2C1E12]">
              {article.subtitle}
            </p>
          )}

          {/* Archival Correspondence Attribution */}
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-y border-[#4A3522]/50 py-3 text-xs text-[#2C1E12]">
            <div className="space-y-0.5">
              <p>
                <span className="font-bold uppercase text-[#4A3522]">FROM: </span>
                <span className="font-bold text-[#111111]">
                  {contributor ? (
                    <Link href={`/contributors/${contributor.slug}`} className="underline hover:text-[#4A3522]">
                      {article.authorName}
                    </Link>
                  ) : (
                    article.authorName
                  )}
                </span>
              </p>
              {article.authorRoleTitle && <p className="italic text-[#4A3522]">{article.authorRoleTitle}</p>}
              <p>
                <span className="font-bold uppercase text-[#4A3522]">TO: </span>
                <span>Public Reading Room</span>
              </p>
            </div>
            <div className="sm:text-right">
              <p className="italic">Dated {formatInstitutionalDate(article.publishedAt || article.createdAt)}</p>
              <p className="text-[11px] text-[#4A3522] mt-0.5">
                Amended {formatInstitutionalDate(article.updatedAt)} · {article.readingTimeMinutes} min
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Sticky TOC & Tools */}
          <aside className="min-w-0 lg:col-span-3 space-y-5">
            {toc.length > 0 && (
              <nav aria-label="Table of Contents" className="no-print border border-[#4A3522] bg-[#ECE2CC] p-4">
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#2C1E12] uppercase">
                  Contents
                </p>
                <ul className="mt-2.5 space-y-1.5 text-xs">
                  {toc.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                      <a href={`#${h.id}`} className="text-[#111111] hover:underline">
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
              <figure className="mb-6 border border-[#4A3522]">
                <img
                  src={article.coverImageUrl}
                  alt={article.coverImageAlt || article.title}
                  className="w-full object-cover"
                />
                {(article.coverImageCaption || article.coverImageCredit) && (
                  <figcaption className="bg-[#ECE2CC] px-3 py-2 text-[11px] text-[#4A3522]">
                    {article.coverImageCaption}{" "}
                    {article.coverImageCredit && <span className="italic">({article.coverImageCredit})</span>}
                  </figcaption>
                )}
              </figure>
            )}

            <div className="mb-6 border-l-2 border-[#2C1E12] bg-[#ECE2CC] p-4">
              <p className="text-[10.5px] font-bold tracking-[0.16em] text-[#111111] uppercase">
                Abstract
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#111111]">{article.abstract}</p>
            </div>

            <div
              className="tdd-prose"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />

            {article.footnotes.length > 0 && (
              <section className="mt-8 border-t border-[#2C1E12] pt-4">
                <h2 className="text-xs font-bold tracking-[0.16em] text-[#111111] uppercase">
                  Footnotes &amp; Source Notes
                </h2>
                <ol className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[#2C1E12]">
                  {article.footnotes.map((fn) => (
                    <li key={fn.id}>
                      <span className="font-bold text-[#111111]">[{fn.id}]</span> {fn.text}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {article.bibliography.length > 0 && (
              <section className="mt-6 border-t border-[#4A3522]/40 pt-5">
                <h2 className="text-xs font-bold tracking-[0.16em] text-[#111111] uppercase">
                  References &amp; Bibliography
                </h2>
                <ul className="mt-2.5 list-disc pl-5 space-y-1 text-xs text-[#2C1E12]">
                  {article.bibliography.map((ref, idx) => (
                    <li key={idx}>{ref}</li>
                  ))}
                </ul>
              </section>
            )}

            {contributor && (
              <section className="mt-8 border border-[#4A3522] bg-[#ECE2CC] p-5">
                <p className="text-[10.5px] font-bold tracking-[0.16em] text-[#4A3522] uppercase">
                  Author Record
                </p>
                <h3 className="mt-1 text-base font-bold text-[#111111]">
                  <Link href={`/contributors/${contributor.slug}`} className="underline">
                    {contributor.fullName}
                  </Link>
                </h3>
                <p className="text-xs italic text-[#4A3522]">{contributor.positionSummary}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#2C1E12]">{contributor.biography}</p>
              </section>
            )}
          </div>

          {/* Right Sidebar: Related & Most Read */}
          <aside className="no-print lg:col-span-3 space-y-5">
            {related.length > 0 && (
              <div className="border border-[#4A3522] bg-[#ECE2CC] p-4">
                <h2 className="text-xs font-bold tracking-[0.14em] text-[#111111] uppercase border-b border-[#4A3522]/40 pb-2">
                  Related Records
                </h2>
                <div className="mt-3 space-y-3">
                  {related.map((r) => (
                    <Link key={r.id} href={`/research/${r.slug}`} className="block group">
                      <span className="text-[10px] font-bold tracking-wider text-[#4A3522] uppercase">
                        {r.categoryName}
                      </span>
                      <p className="mt-0.5 text-xs font-bold text-[#111111] group-hover:underline">
                        {r.title}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="border border-[#4A3522] bg-[#ECE2CC] p-4">
              <h2 className="text-xs font-bold tracking-[0.14em] text-[#111111] uppercase border-b border-[#4A3522]/40 pb-2">
                Most Consulted
              </h2>
              <div className="mt-3 space-y-2.5">
                {mostRead.map((m, idx) => (
                  <Link key={m.id} href={`/research/${m.slug}`} className="flex items-start gap-2 group">
                    <span className="text-xs font-bold text-[#4A3522]">0{idx + 1}</span>
                    <span className="text-xs text-[#111111] group-hover:underline">{m.title}</span>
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
