import React from "react";
import { notFound } from "next/navigation";
import { ArticleEditorClient } from "@/components/admin/ArticleEditorClient";
import { getCurrentSession } from "@/lib/services/auth";
import {
  getArticleByIdForStaff,
  listArticleCategories,
  listArticleVersions,
  listContributors,
  listResearchAreas,
} from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getCurrentSession();
  if (!session) return null;
  const { id } = await params;

  const [article, versions, categories, researchAreas, contributors] = await Promise.all([
    getArticleByIdForStaff(session.user, id),
    listArticleVersions(id),
    listArticleCategories(),
    listResearchAreas(),
    listContributors(true),
  ]);

  if (!article) notFound();

  return (
    <ArticleEditorClient
      article={article}
      versions={versions}
      categories={categories}
      researchAreas={researchAreas}
      contributors={contributors}
      userRole={session.user.roleSlug}
    />
  );
}
