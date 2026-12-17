import { NextResponse } from "next/server";
import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "@/lib/security";
import { AuthError, requireRole } from "@/lib/services/auth";
import { deleteNavigationItem, upsertNavigationItem, upsertWebsitePage } from "@/lib/services/repository";

const pageSchema = z.object({
  kind: z.literal("page"),
  id: z.string().optional(),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  title: z.string().min(2),
  subtitle: z.string().optional().nullable(),
  contentMarkdown: z.string().min(10),
  pageType: z.enum(["institutional", "legal", "landing"]).default("institutional"),
  isPublished: z.boolean().default(true),
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
});

const navSchema = z.object({
  kind: z.literal("navigation"),
  id: z.string().optional(),
  label: z.string().min(1).max(60),
  href: z.string().trim().min(1).max(200).refine(isSafeHttpOrRelativeUrl, "Navigation href must use an internal / path or http(s)://."),
  location: z.enum(["header", "footer_research", "footer_about", "footer_publications", "footer_legal"]).default("header"),
  displayOrder: z.number().int().min(0).default(1),
  isVisible: z.boolean().default(true),
  openInNewTab: z.boolean().default(false),
});

export async function POST(req: Request) {
  try {
    const session = await requireRole("admin");
    const body = await req.json().catch(() => null);

    if (body?.kind === "page") {
      const parsed = pageSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid page." }, { status: 400 });
      const page = await upsertWebsitePage(session.user, parsed.data);
      return NextResponse.json({ page });
    }

    if (body?.kind === "navigation") {
      const parsed = navSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid navigation item." }, { status: 400 });
      const item = await upsertNavigationItem(session.user, parsed.data);
      return NextResponse.json({ item });
    }

    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to save content." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await requireRole("admin");
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("navId");
    if (!id) return NextResponse.json({ error: "Missing navId." }, { status: 400 });
    await deleteNavigationItem(session.user, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Delete failed." }, { status: 500 });
  }
}
