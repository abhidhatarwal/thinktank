import React from "react";
import { notFound } from "next/navigation";
import { EditorialPageHeader } from "@/components/ui/EditorialPageHeader";
import { renderSafeMarkdownHtml } from "@/lib/security";
import { getWebsitePageBySlug } from "@/lib/services/repository";

export async function InstitutionalPolicyView({ slug }: { slug: string }) {
  const page = await getWebsitePageBySlug(slug);
  if (!page) notFound();

  const html = renderSafeMarkdownHtml(page.contentMarkdown);

  return (
    <div className="bg-[#E4DDD0]">
      <EditorialPageHeader
        kicker="Institutional Governance"
        title={page.title}
        description={page.subtitle ?? undefined}
      />

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="tdd-prose" dangerouslySetInnerHTML={{ __html: html }} />
      </section>
    </div>
  );
}
