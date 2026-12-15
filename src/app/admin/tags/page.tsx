import React from "react";
import { redirect } from "next/navigation";
import { TaxonomyAdminClient } from "@/components/admin/TaxonomyAdminClient";
import { canApproveOrPublishArticle } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listArticleTags } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminTagsPage() {
  const session = await getCurrentSession();
  if (!session || !canApproveOrPublishArticle(session.user.roleSlug)) redirect("/admin");
  const tags = await listArticleTags();
  return <TaxonomyAdminClient type="tag" title="Research Tags" items={tags} />;
}
