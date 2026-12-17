import { NextResponse } from "next/server";
import { buildDemonstrationPdfBuffer, readLocalUpload } from "@/lib/data/local-store";
import { hasMinimumRole, sanitizeContentDispositionFilename } from "@/lib/security";
import { getCurrentSession } from "@/lib/services/auth";
import { getPublicationById, recordPublicationDownload } from "@/lib/services/repository";
import { sbDownloadStorageFile } from "@/lib/services/supabase-repository";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function GET(_req: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const pub = await getPublicationById(id);
  if (!pub) {
    return NextResponse.json({ error: "Publication not found." }, { status: 404 });
  }

  // Enforce permission check for non-public or unpublished documents
  if (!pub.isPublic || pub.status !== "published") {
    const session = await getCurrentSession();
    if (!session || !hasMinimumRole(session.user.roleSlug, "researcher")) {
      return NextResponse.json({ error: "Forbidden: restricted document requires staff authorization." }, { status: 403 });
    }
  }

  await recordPublicationDownload(pub.id);

  let pdfBuffer: Buffer | null = null;
  if (pub.pdfStoragePath) {
    if (isSupabaseConfigured()) {
      const bucket = pub.isPublic ? "publications-public" : "publications-private";
      pdfBuffer =
        (await sbDownloadStorageFile(bucket, pub.pdfStoragePath)) ??
        (await sbDownloadStorageFile("public-media", pub.pdfStoragePath));
    } else {
      pdfBuffer = readLocalUpload(pub.pdfStoragePath);
    }
  }
  if (!pdfBuffer) {
    pdfBuffer = buildDemonstrationPdfBuffer({
      title: pub.title,
      author: pub.authorName,
      abstract: pub.abstract,
      year: pub.publicationYear,
      doi: pub.doi,
    });
  }

  const safePdfName = sanitizeContentDispositionFilename(`${pub.slug}.pdf`);

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${safePdfName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
