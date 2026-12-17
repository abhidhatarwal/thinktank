import { NextResponse } from "next/server";
import { z } from "zod";
import { canActorAssignRole } from "@/lib/rbac";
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
    await requireRole("admin");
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
    const session = await requireRole("admin");
    const body = await req.json().catch(() => null);
    const parsed = userSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
    }

    if (!canActorAssignRole(session.user.roleSlug, parsed.data.roleSlug)) {
      return NextResponse.json(
        { error: "Only Super Admins may create or assign Administrator or Super Admin accounts." },
        { status: 403 }
      );
    }

    const existingUsers = await listUsersAdmin();
    const cleanEmail = parsed.data.email.trim().toLowerCase();
    const targetUser = existingUsers.find(
      (u) => (parsed.data.id && u.id === parsed.data.id) || u.email.toLowerCase() === cleanEmail
    );
    if (targetUser && !canActorAssignRole(session.user.roleSlug, targetUser.roleSlug)) {
      return NextResponse.json(
        { error: "Only Super Admins may modify Administrator or Super Admin accounts." },
        { status: 403 }
      );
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
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to save user." },
      { status: 500 }
    );
  }
}
