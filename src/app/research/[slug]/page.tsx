import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Clock } from "lucide-react";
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
    <article className="bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />

      {/* Editorial Header */}
      <header className="bg-[#101A2C] py-14 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/research"
            className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-[#B69A62] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Research
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs">
            <span className="font-label-meta bg-[#B69A62] px-2.5 py-1 font-semibold tracking-wider text-[#101A2C] uppercase">
              {article.categoryName}
            </span>
            <span className="text-[#D8D3C8] uppercase tracking-wider">{article.articleType}</span>
            <span className="text-[#9AA3AE]">·</span>
            <span className="inline-flex items-center gap-1 text-[#D8D3C8]">
              <Clock className="h-3.5 w-3.5 text-[#B69A62]" />
              {article.readingTimeMinutes} min read
            </span>
          </div>

          <h1 className="font-serif-display mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
            {article.title}
          </h1>
          {article.subtitle && (
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#E7E2D8]">
              {article.subtitle}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#243451] pt-5 text-xs text-[#D8D3C8]">
            <div>
              <p className="font-semibold text-white">
                {contributor ? (
                  <Link href={`/contributors/${contributor.slug}`} className="hover:text-[#B69A62]">
                    {article.authorName}
                  </Link>
                ) : (
                  article.authorName
                )}
              </p>
              {article.authorRoleTitle && <p className="text-[#9AA3AE]">{article.authorRoleTitle}</p>}
            </div>
            <div className="sm:text-right">
              <p>Published: {formatInstitutionalDate(article.publishedAt || article.createdAt)}</p>
              <p className="text-[#9AA3AE]">Updated: {formatInstitutionalDate(article.updatedAt)}</p>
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
              <nav aria-label="Table of Contents" className="no-print border border-[#E5DFD3] bg-[#FAF8F3] p-5">
                <p className="font-label-meta text-[11px] font-semibold tracking-widest text-[#B69A62] uppercase">
                  Contents
                </p>
                <ul className="mt-3 space-y-2 text-xs">
                  {toc.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                      <a href={`#${h.id}`} className="text-[#101A2C] hover:text-[#B69A62]">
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
              <figure className="mb-8 border border-[#E5DFD3]">
                <img
                  src={article.coverImageUrl}
                  alt={article.coverImageAlt || article.title}
                  className="w-full object-cover"
                />
                {(article.coverImageCaption || article.coverImageCredit) && (
                  <figcaption className="bg-[#FAF8F3] px-4 py-2 text-xs text-[#747D89]">
                    {article.coverImageCaption}{" "}
                    {article.coverImageCredit && <span className="italic">({article.coverImageCredit})</span>}
                  </figcaption>
                )}
              </figure>
            )}

            <div className="mb-8 border-l-4 border-[#B69A62] bg-[#F4F0E7] p-5">
              <p className="font-label-meta text-[11px] font-semibold tracking-widest text-[#101A2C] uppercase">
                Executive Abstract
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#17191D]">{article.abstract}</p>
            </div>

            <div
              className="tdd-prose"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />

            {/* Footnotes */}
            {article.footnotes.length > 0 && (
              <section className="mt-10 border-t border-[#E5DFD3] pt-6">
                <h2 className="font-serif-display text-xl font-bold text-[#101A2C]">Footnotes &amp; Endnotes</h2>
                <ol className="mt-3 space-y-2 text-xs leading-relaxed text-[#4A515B]">
                  {article.footnotes.map((fn) => (
                    <li key={fn.id}>
                      <span className="font-semibold text-[#101A2C]">[{fn.id}]</span> {fn.text}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Bibliography */}
            {article.bibliography.length > 0 && (
              <section className="mt-8 border-t border-[#E5DFD3] pt-6">
                <h2 className="font-serif-display text-xl font-bold text-[#101A2C]">References &amp; Bibliography</h2>
                <ul className="mt-3 list-disc pl-5 space-y-1.5 text-xs text-[#4A515B]">
                  {article.bibliography.map((ref, idx) => (
                    <li key={idx}>{ref}</li>
                  ))}
                </ul>
              </section>
            )}

            {/* Author Box */}
            {contributor && (
              <section className="mt-10 border border-[#DFD8CA] bg-[#FAF8F3] p-6">
                <p className="font-label-meta text-[11px] font-semibold tracking-widest text-[#B69A62] uppercase">
                  About the Author
                </p>
                <h3 className="font-serif-display mt-1 text-lg font-bold text-[#101A2C]">
                  <Link href={`/contributors/${contributor.slug}`} className="hover:text-[#B69A62]">
                    {contributor.fullName}
                  </Link>
                </h3>
                <p className="text-xs font-medium text-[#747D89]">{contributor.positionSummary}</p>
                <p className="mt-2 text-xs leading-relaxed text-[#4A515B]">{contributor.biography}</p>
              </section>
            )}
          </div>

          {/* Right Sidebar: Related & Most Read */}
          <aside className="no-print lg:col-span-3 space-y-6">
            {related.length > 0 && (
              <div className="border border-[#E5DFD3] bg-white p-5">
                <h2 className="font-serif-display text-lg font-bold text-[#101A2C] border-b border-[#ECE7DC] pb-2">
                  Related Research
                </h2>
                <div className="mt-4 space-y-4">
                  {related.map((r) => (
                    <Link key={r.id} href={`/research/${r.slug}`} className="block group">
                      <span className="text-[10px] font-semibold tracking-wider text-[#B69A62] uppercase">
                        {r.categoryName}
                      </span>
                      <p className="font-serif-display mt-0.5 text-sm font-semibold text-[#101A2C] group-hover:text-[#B69A62]">
                        {r.title}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="border border-[#E5DFD3] bg-[#FAF8F3] p-5">
              <h2 className="font-serif-display text-lg font-bold text-[#101A2C] border-b border-[#ECE7DC] pb-2">
                Most-Read Research
              </h2>
              <div className="mt-4 space-y-3">
                {mostRead.map((m, idx) => (
                  <Link key={m.id} href={`/research/${m.slug}`} className="flex items-start gap-2.5 group">
                    <span className="font-label-meta text-xs font-bold text-[#B69A62]">
                      0{idx + 1}
                    </span>
                    <span className="text-xs font-medium text-[#101A2C] group-hover:text-[#B69A62]">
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
