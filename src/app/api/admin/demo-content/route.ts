import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/services/auth";
import { removeDemoContent } from "@/lib/services/repository";

const bodySchema = z.object({
  action: z.enum(["remove_demo"]),
});

export async function POST(req: Request) {
  try {
    const session = await requireRole("super_admin");
    const body = await req.json().catch(() => null);
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Restoring sample demo content is disabled; archive remains Coming Soon until real research is published." }, { status: 400 });
    }

    const res = await removeDemoContent(session.user);
    return NextResponse.json({
      ok: true,
      demoContentRemoved: true,
      removedCounts: res.removedCounts,
      message: "Sample demonstration articles, news, profiles, and events removed. Public pages display Coming Soon until real content is published.",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to update demonstration content." }, { status: 500 });
  }
}
