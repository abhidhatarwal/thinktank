import { NextResponse } from "next/server";
import { verifyUploadedBinarySignature } from "@/lib/security";
import { AuthError, requireRole } from "@/lib/services/auth";
import { saveUploadedMediaAsset } from "@/lib/services/repository";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
]);

const MAX_FILE_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB limit for server upload safety

export async function POST(req: Request) {
  try {
    const session = await requireRole("researcher");
    const formData = await req.formData();
    const file = formData.get("file");
    const altText = String(formData.get("altText") || "");
    const isPrivate = String(formData.get("isPrivate") || "false") === "true";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type (${file.type}). Allowed: PDF, PNG, JPEG, WEBP.` },
        { status: 400 }
      );
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json({ error: "File exceeds maximum 4 MB upload limit." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!verifyUploadedBinarySignature(file.type, buffer)) {
      return NextResponse.json(
        { error: "File contents do not match the declared file type." },
        { status: 400 }
      );
    }

    const asset = await saveUploadedMediaAsset(session.user, {
      fileName: file.name,
      mimeType: file.type,
      buffer,
      altText,
      isPrivate,
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
