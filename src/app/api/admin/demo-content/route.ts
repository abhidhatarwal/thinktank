import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/services/auth";
import { removeDemoContent, restoreDemoContent } from "@/lib/services/repository";

const bodySchema = z.object({
  action: z.enum(["remove_demo", "restore_demo"]),
});

export async function POST(req: Request) {
  try {
    const session = await requireRole("super_admin");
    const body = await req.json().catch(() => null);
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    }

    if (parsed.data.action === "remove_demo") {
      const res = await removeDemoContent(session.user);
      return NextResponse.json({
        ok: true,
        demoContentRemoved: true,
        removedCounts: res.removedCounts,
        message: "Sample demonstration articles, news, profiles, and events removed. Public pages now display Coming Soon until real content is published.",
      });
    }

    await restoreDemoContent(session.user);
    return NextResponse.json({
      ok: true,
      demoContentRemoved: false,
      message: "Sample demonstration content restored.",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to update demonstration content." }, { status: 500 });
  }
}
