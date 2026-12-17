import { NextResponse } from "next/server";
import { checkRateLimitAsync, hashIpAddress } from "@/lib/security";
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
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimitAsync(`analytics:${hashIpAddress(ip)}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const rawPath = typeof body?.path === "string" ? body.path.trim() : "/";
  const path = rawPath.startsWith("/") && !rawPath.startsWith("//") ? rawPath.slice(0, 200) : "/";
  const rawTopic = typeof body?.topicSlug === "string" ? body.topicSlug.trim() : undefined;
  const topicSlug = rawTopic && /^[a-z0-9-]+$/i.test(rawTopic) ? rawTopic.slice(0, 80) : undefined;
  await recordPageView(path, topicSlug);
  return NextResponse.json({ ok: true });
}
