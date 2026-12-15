import { NextResponse } from "next/server";
import { AuthError, getCurrentSession, requireRole } from "@/lib/services/auth";
import { listArticlesForStaff, listPublishedArticles, upsertArticle } from "@/lib/services/repository";
import { articleUpsertSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");

  if (scope === "editorial") {
    try {
      const session = await requireRole("researcher");
      const items = await listArticlesForStaff(session.user);
      return NextResponse.json({ items });
    } catch (err) {
      if (err instanceof AuthError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      return NextResponse.json({ error: "Server error." }, { status: 500 });
    }
  }

  const categorySlug = searchParams.get("category") ?? undefined;
  const researchAreaSlug = searchParams.get("area") ?? undefined;
  const limit = Number(searchParams.get("limit") || 12);
  const offset = Number(searchParams.get("offset") || 0);

  const data = await listPublishedArticles({
    categorySlug,
    researchAreaSlug,
    limit: Number.isFinite(limit) ? Math.min(limit, 50) : 12,
    offset: Number.isFinite(offset) ? Math.max(offset, 0) : 0,
  });

  return NextResponse.json(data);
}

export async function POST(req: Request) {
  try {
    const session = await requireRole("researcher");
    const body = await req.json().catch(() => null);
    const parsed = articleUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation error." }, { status: 400 });
    }

    const id = typeof body?.id === "string" ? body.id : undefined;
    const result = await upsertArticle(session.user, { ...parsed.data, id });
    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ article: result.article }, { status: id ? 200 : 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const current = await getCurrentSession();
    if (!current) return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    return NextResponse.json({ error: "Unable to save article." }, { status: 500 });
  }
}
