import React from "react";
import { redirect } from "next/navigation";
import { RegistrationsAdminClient } from "@/components/admin/RegistrationsAdminClient";
import { canManageSiteAdministration } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listEventRegistrationsAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminRegistrationsPage() {
  const session = await getCurrentSession();
  if (!session || !canManageSiteAdministration(session.user.roleSlug)) redirect("/admin");
  const registrations = await listEventRegistrationsAdmin();
  return <RegistrationsAdminClient registrations={registrations} />;
}
