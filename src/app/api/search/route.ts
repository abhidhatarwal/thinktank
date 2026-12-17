import { NextResponse } from "next/server";
import { checkRateLimitAsync, hashIpAddress } from "@/lib/security";
import { globalSearch } from "@/lib/services/repository";

export async function GET(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimitAsync(`search:${hashIpAddress(ip)}`, 45, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Search rate limit exceeded. Please wait briefly." }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const query = (searchParams.get("q") || "").trim().slice(0, 120);
  const kind = searchParams.get("kind")?.slice(0, 40) || undefined;
  const category = searchParams.get("category")?.slice(0, 80) || undefined;
  const author = searchParams.get("author")?.slice(0, 120) || undefined;
  const dateFrom = searchParams.get("dateFrom")?.slice(0, 30) || undefined;
  const sort = searchParams.get("sort") === "date" ? "date" : "relevance";

  const results = await globalSearch({ query, kind, category, author, dateFrom, sort });
  return NextResponse.json({ results, total: results.length });
}
