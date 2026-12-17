import { NextResponse } from "next/server";
import { checkRateLimitAsync, hashIpAddress } from "@/lib/security";
import { createPasswordResetToken } from "@/lib/services/auth";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { forgotPasswordSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimitAsync(`forgot_pw:${hashIpAddress(ip)}`, 5, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many reset requests. Please try again later." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid email." }, { status: 400 });
  }

  const { token } = await createPasswordResetToken(parsed.data.email);
  if (token) {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    await sendInstitutionalEmail({
      kind: "password_reset",
      to: parsed.data.email,
      subject: "TDD Account Password Reset",
      previewText: "Instructions to reset your TDD account password.",
      heading: "Password Reset Request",
      bodyParagraphs: [
        "A password reset was requested for your TDD account. If you did not request this, you may safely disregard this message.",
      ],
      ctaLabel: "Reset Password",
      ctaUrl: `${baseUrl}/auth/reset-password?token=${token}`,
    });
  }

  return NextResponse.json({
    ok: true,
    message: "If an account matches that email address, reset instructions have been issued.",
  });
}
