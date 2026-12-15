import { NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/services/auth";
import { listAllPublicationsAdmin, listPublicPublications, upsertPublication } from "@/lib/services/repository";
import { publicationUpsertSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("scope") === "admin") {
    try {
      await requireRole("editor");
      const items = await listAllPublicationsAdmin();
      return NextResponse.json({ items });
    } catch (err) {
      if (err instanceof AuthError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      return NextResponse.json({ error: "Server error." }, { status: 500 });
    }
  }

  const categorySlug = searchParams.get("category") ?? undefined;
  const yearParam = searchParams.get("year");
  const year = yearParam ? Number(yearParam) : undefined;
  const author = searchParams.get("author") ?? undefined;
  const subjectSlug = searchParams.get("subject") ?? undefined;

  const items = await listPublicPublications({
    categorySlug,
    year: year && Number.isFinite(year) ? year : undefined,
    author,
    subjectSlug,
  });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  try {
    const session = await requireRole("admin");
    const body = await req.json().catch(() => null);
    const parsed = publicationUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
    }

    const id = typeof body?.id === "string" ? body.id : undefined;
    const publication = await upsertPublication(session.user, { ...parsed.data, id });
    return NextResponse.json({ publication }, { status: id ? 200 : 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to save publication." }, { status: 500 });
  }
}
