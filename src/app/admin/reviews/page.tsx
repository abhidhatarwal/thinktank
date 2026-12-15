import React from "react";
import { EditorialReviewClient } from "@/components/admin/EditorialReviewClient";
import { getCurrentSession } from "@/lib/services/auth";
import { listArticlesForStaff, listEditorialReviews } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const session = await getCurrentSession();
  if (!session) return null;

  const [articles, reviews] = await Promise.all([
    listArticlesForStaff(session.user),
    listEditorialReviews(),
  ]);

  return (
    <EditorialReviewClient
      articles={articles}
      reviews={reviews}
      userRole={session.user.roleSlug}
    />
  );
}
