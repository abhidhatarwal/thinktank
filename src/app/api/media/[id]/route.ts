import { NextResponse } from "next/server";
import { readLocalUpload } from "@/lib/data/local-store";
import { hasMinimumRole } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { listMediaAssetsAdmin } from "@/lib/services/repository";
import { sbDownloadStorageFile } from "@/lib/services/supabase-repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const assets = await listMediaAssetsAdmin();
  const asset = assets.find((a) => a.id === id);
  if (!asset) {
    return NextResponse.json({ error: "Media asset not found." }, { status: 404 });
  }

  if (asset.isPrivate) {
    const session = await getCurrentSession();
    if (!session || !hasMinimumRole(session.user.roleSlug, "researcher")) {
      return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    }
  }

  const buffer = isSupabaseConfigured()
    ? await sbDownloadStorageFile(asset.storageBucket, asset.storagePath)
    : readLocalUpload(asset.storagePath);
  if (!buffer) {
    return NextResponse.json({ error: "Stored file missing." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Disposition": `inline; filename="${asset.fileName}"`,
    },
  });
}
