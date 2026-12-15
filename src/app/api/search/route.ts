import { NextResponse } from "next/server";
import { globalSearch } from "@/lib/services/repository";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || "";
  const kind = searchParams.get("kind") || undefined;
  const category = searchParams.get("category") || undefined;
  const author = searchParams.get("author") || undefined;
  const dateFrom = searchParams.get("dateFrom") || undefined;
  const sort = searchParams.get("sort") === "date" ? "date" : "relevance";

  const results = await globalSearch({ query, kind, category, author, dateFrom, sort });
  return NextResponse.json({ results, total: results.length });
}
