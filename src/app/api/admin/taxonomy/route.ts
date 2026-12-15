import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/services/auth";
import { createArticleCategory, createArticleTag } from "@/lib/services/repository";

const taxonomySchema = z.object({
  type: z.enum(["category", "tag"]),
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(240).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await requireRole("editor");
    const body = await req.json().catch(() => null);
    const parsed = taxonomySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
    }

    if (parsed.data.type === "category") {
      const category = await createArticleCategory(session.user, parsed.data);
      return NextResponse.json({ category }, { status: 201 });
    }
    const tag = await createArticleTag(session.user, parsed.data);
    return NextResponse.json({ tag }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to create taxonomy item." }, { status: 500 });
  }
}
