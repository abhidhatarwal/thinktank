import React from "react";
import { redirect } from "next/navigation";
import { PagesAdminClient } from "@/components/admin/PagesAdminClient";
import { canManageSiteAdministration } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listWebsitePagesAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  const session = await getCurrentSession();
  if (!session || !canManageSiteAdministration(session.user.roleSlug)) redirect("/admin");
  const pages = await listWebsitePagesAdmin();
  return <PagesAdminClient pages={pages} />;
}
