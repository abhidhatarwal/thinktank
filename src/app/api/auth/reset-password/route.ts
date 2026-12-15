import { NextResponse } from "next/server";
import { z } from "zod";
import { resetPasswordWithToken } from "@/lib/services/auth";

const resetSchema = z.object({
  token: z.string().min(6),
  password: z.string().min(10, "Password must be at least 10 characters."),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = resetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid payload." }, { status: 400 });
  }

  const res = await resetPasswordWithToken(parsed.data.token, parsed.data.password);
  if (!res.success) {
    return NextResponse.json({ error: res.error || "Unable to reset password." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
