import { NextResponse } from "next/server";
import { readLocalUpload } from "@/lib/data/local-store";
import { hasMinimumRole, sanitizeContentDispositionFilename } from "@/lib/security";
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

  const safeName = sanitizeContentDispositionFilename(asset.fileName);
  const safeMime = asset.mimeType === "image/svg+xml" ? "application/octet-stream" : asset.mimeType;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": safeMime,
      "Content-Disposition": `inline; filename="${safeName}"`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": asset.isPrivate ? "private, no-store" : "public, max-age=3600",
    },
  });
}
