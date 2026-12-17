import React from "react";
import { EditorialReviewClient } from "@/components/admin/EditorialReviewClient";
import { getCurrentSession } from "@/lib/services/auth";
import { listArticlesForStaff, listEditorialReviews } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const session = await getCurrentSession();
  if (!session) return null;

  const [articles, allReviews] = await Promise.all([
    listArticlesForStaff(session.user),
    listEditorialReviews(),
  ]);

  const allowedIds = new Set(articles.map((a) => a.id));
  const reviews =
    session.user.roleSlug === "researcher"
      ? allReviews.filter((r) => allowedIds.has(r.articleId))
      : allReviews;

  return (
    <EditorialReviewClient
      articles={articles}
      reviews={reviews}
      userRole={session.user.roleSlug}
    />
  );
}
