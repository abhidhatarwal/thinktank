import { NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/services/auth";
import { toggleSavedArticle } from "@/lib/services/repository";

export async function POST(_req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireRole("subscriber");
    const { id } = await context.params;
    const result = await toggleSavedArticle(session.user.id, id);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to toggle bookmark." }, { status: 500 });
  }
}
