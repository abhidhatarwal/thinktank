import React from "react";
import { redirect } from "next/navigation";
import { ContributorsAdminClient } from "@/components/admin/ContributorsAdminClient";
import { canManageSiteAdministration } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listContributors } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminContributorsPage() {
  const session = await getCurrentSession();
  if (!session || !canManageSiteAdministration(session.user.roleSlug)) redirect("/admin");
  const contributors = await listContributors(true);
  return <ContributorsAdminClient contributors={contributors} />;
}
