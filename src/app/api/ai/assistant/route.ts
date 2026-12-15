import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, hashIpAddress } from "@/lib/security";
import { generateEditorialDraftSummary, queryPublishedResearchAssistant } from "@/lib/services/ai";
import { requireRole } from "@/lib/services/auth";
import { listPublicPublications, listPublishedArticles } from "@/lib/services/repository";

const askSchema = z.object({
  mode: z.enum(["ask", "summarize"]).default("ask"),
  question: z.string().trim().min(3).max(600).optional(),
  title: z.string().trim().max(240).optional(),
  bodyMarkdown: z.string().trim().max(20000).optional(),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = checkRateLimit(`ai:${hashIpAddress(ip)}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = askSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (parsed.data.mode === "summarize") {
    await requireRole("researcher");
    const result = await generateEditorialDraftSummary({
      title: parsed.data.title || "Untitled",
      bodyMarkdown: parsed.data.bodyMarkdown || "",
    });
    return NextResponse.json(result);
  }

  if (!parsed.data.question) {
    return NextResponse.json({ error: "Question is required." }, { status: 400 });
  }

  const [{ items: articles }, publications] = await Promise.all([
    listPublishedArticles({ limit: 50 }),
    listPublicPublications(),
  ]);

  const answer = await queryPublishedResearchAssistant({
    question: parsed.data.question,
    articles,
    publications,
  });

  return NextResponse.json(answer);
}
