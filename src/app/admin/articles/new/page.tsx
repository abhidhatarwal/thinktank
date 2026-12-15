import React from "react";
import { ArticleEditorClient } from "@/components/admin/ArticleEditorClient";
import { getCurrentSession } from "@/lib/services/auth";
import { listArticleCategories, listContributors, listResearchAreas } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const session = await getCurrentSession();
  if (!session) return null;

  const [categories, researchAreas, contributors] = await Promise.all([
    listArticleCategories(),
    listResearchAreas(),
    listContributors(true),
  ]);

  return (
    <ArticleEditorClient
      categories={categories}
      researchAreas={researchAreas}
      contributors={contributors}
      userRole={session.user.roleSlug}
    />
  );
}
