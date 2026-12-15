import React from "react";
import { notFound } from "next/navigation";
import { renderSafeMarkdownHtml } from "@/lib/security";
import { getWebsitePageBySlug } from "@/lib/services/repository";

export async function InstitutionalPolicyView({ slug }: { slug: string }) {
  const page = await getWebsitePageBySlug(slug);
  if (!page) notFound();

  const html = renderSafeMarkdownHtml(page.contentMarkdown);

  return (
    <div className="bg-white">
      <section className="bg-[#101A2C] py-12 text-white border-b-2 border-[#B69A62]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="font-label-meta text-xs font-semibold tracking-[0.22em] text-[#B69A62] uppercase">
            Institutional Governance
          </p>
          <h1 className="font-serif-display mt-2 text-3xl font-bold sm:text-4xl">{page.title}</h1>
          {page.subtitle && <p className="mt-2 text-sm text-[#D8D3C8]">{page.subtitle}</p>}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="tdd-prose" dangerouslySetInnerHTML={{ __html: html }} />
      </section>
    </div>
  );
}
