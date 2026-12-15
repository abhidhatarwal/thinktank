import React from "react";
import { redirect } from "next/navigation";
import { EnquiriesAdminClient } from "@/components/admin/EnquiriesAdminClient";
import { canManageSiteAdministration } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listContactEnquiriesAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const session = await getCurrentSession();
  if (!session || !canManageSiteAdministration(session.user.roleSlug)) redirect("/admin");
  const enquiries = await listContactEnquiriesAdmin();
  return <EnquiriesAdminClient enquiries={enquiries} />;
}
