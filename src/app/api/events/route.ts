import { NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/services/auth";
import { listEvents, upsertEvent } from "@/lib/services/repository";
import { eventUpsertSchema } from "@/lib/validation";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("scope") === "admin") {
    try {
      await requireRole("admin");
      const items = await listEvents(true);
      return NextResponse.json({ items });
    } catch (err) {
      if (err instanceof AuthError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      return NextResponse.json({ error: "Error loading events." }, { status: 500 });
    }
  }
  const items = await listEvents(false);
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  try {
    const session = await requireRole("admin");
    const body = await req.json().catch(() => null);
    const parsed = eventUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
    }
    const id = typeof body?.id === "string" ? body.id : undefined;
    const event = await upsertEvent(session.user, {
      ...parsed.data,
      id,
      speakers: parsed.data.speakers.map((s, idx) => ({ id: `sp-${idx}-${Date.now()}`, ...s })),
    });
    return NextResponse.json({ event }, { status: id ? 200 : 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to save event." }, { status: 500 });
  }
}
