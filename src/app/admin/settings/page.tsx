import React from "react";
import { redirect } from "next/navigation";
import { SettingsAdminClient } from "@/components/admin/SettingsAdminClient";
import { canManageSiteAdministration } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { getSiteSettings } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getCurrentSession();
  if (!session || !canManageSiteAdministration(session.user.roleSlug)) redirect("/admin");
  const settings = await getSiteSettings();
  return <SettingsAdminClient initialSettings={settings} actorRole={session.user.roleSlug} />;
}
