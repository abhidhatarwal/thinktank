import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/services/auth";
import { createOrUpdateStaffUser, listUsersAdmin } from "@/lib/services/repository";

const userSchema = z.object({
  id: z.string().optional(),
  email: z.string().trim().email(),
  fullName: z.string().trim().min(2).max(120),
  roleSlug: z.enum(["super_admin", "admin", "editor", "researcher", "subscriber"]),
  title: z.string().trim().max(160).optional(),
  isActive: z.boolean().default(true),
  password: z.string().min(10).optional().or(z.literal("")),
});

export async function GET() {
  try {
    await requireRole("super_admin");
    const users = await listUsersAdmin();
    return NextResponse.json({ users });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to list users." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireRole("super_admin");
    const body = await req.json().catch(() => null);
    const parsed = userSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
    }
    const user = await createOrUpdateStaffUser(session.user, {
      ...parsed.data,
      password: parsed.data.password || undefined,
    });
    return NextResponse.json({ user });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to save user." }, { status: 500 });
  }
}
