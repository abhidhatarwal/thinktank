import React from "react";
import { redirect } from "next/navigation";
import { IntelligenceAdminClient } from "@/components/admin/IntelligenceAdminClient";
import { canApproveOrPublishArticle } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listIntelligenceEntries, listRegions } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminIntelligencePage() {
  const session = await getCurrentSession();
  if (!session || !canApproveOrPublishArticle(session.user.roleSlug)) redirect("/admin");
  const [entries, regions] = await Promise.all([
    listIntelligenceEntries({ includeDrafts: true }),
    listRegions(),
  ]);
  return <IntelligenceAdminClient entries={entries} regions={regions} />;
}
