import React from "react";
import { MediaAdminClient } from "@/components/admin/MediaAdminClient";
import { hasMinimumRole } from "@/lib/rbac";
import { getCurrentSession } from "@/lib/services/auth";
import { listMediaAssetsAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const session = await getCurrentSession();
  if (!session) return null;

  const allAssets = await listMediaAssetsAdmin();
  const assets = hasMinimumRole(session.user.roleSlug, "editor")
    ? allAssets
    : allAssets.filter((a) => !a.isPrivate);

  return <MediaAdminClient assets={assets} />;
}
