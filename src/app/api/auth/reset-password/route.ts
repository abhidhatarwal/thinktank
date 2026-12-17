import { NextResponse } from "next/server";
import { checkRateLimitAsync, hashIpAddress } from "@/lib/security";
import { resetPasswordWithToken } from "@/lib/services/auth";
import { resetPasswordSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimitAsync(`reset_pw:${hashIpAddress(ip)}`, 10, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many password reset attempts. Please try again later." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid payload." }, { status: 400 });
  }

  const res = await resetPasswordWithToken(
    {
      token: parsed.data.token,
      code: parsed.data.code,
      tokenHash: parsed.data.tokenHash,
    },
    parsed.data.password
  );
  if (!res.success) {
    return NextResponse.json({ error: res.error || "Unable to reset password." }, { status: 400 });
  }
  return NextResponse.json({ ok: true });
}
