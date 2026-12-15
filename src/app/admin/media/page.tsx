import React from "react";
import { MediaAdminClient } from "@/components/admin/MediaAdminClient";
import { listMediaAssetsAdmin } from "@/lib/services/repository";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const assets = await listMediaAssetsAdmin();
  return <MediaAdminClient assets={assets} />;
}
