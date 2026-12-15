import { NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/services/auth";
import { getAnalyticsSummaryAdmin, recordPageView } from "@/lib/services/repository";

export async function GET() {
  try {
    await requireRole("admin");
    const summary = await getAnalyticsSummaryAdmin();
    return NextResponse.json({ summary });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load analytics." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const path = typeof body?.path === "string" ? body.path.slice(0, 200) : "/";
  const topicSlug = typeof body?.topicSlug === "string" ? body.topicSlug.slice(0, 80) : undefined;
  await recordPageView(path, topicSlug);
  return NextResponse.json({ ok: true });
}
