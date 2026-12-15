import React from "react";
import { redirect } from "next/navigation";
import { TaxonomyAdminClient } from "@/components/admin/TaxonomyAdminClient";
import { canApproveOrPublishArticle } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listArticleCategories } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const session = await getCurrentSession();
  if (!session || !canApproveOrPublishArticle(session.user.roleSlug)) redirect("/admin");
  const categories = await listArticleCategories();
  return <TaxonomyAdminClient type="category" title="Research Categories" items={categories} />;
}
