import { NextResponse } from "next/server";
import { checkRateLimitAsync, hashIpAddress } from "@/lib/security";
import { registerSubscriberAccount, SESSION_COOKIE_NAME } from "@/lib/services/auth";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { registerSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimitAsync(`register:${hashIpAddress(ip)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many registration attempts." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
  }

  const created = await registerSubscriberAccount(parsed.data);
  if (!created.success) {
    return NextResponse.json(
      {
        error:
          "Unable to complete registration with those details. If you already hold an account, sign in or use Forgot Password.",
      },
      { status: 400 }
    );
  }

  await sendInstitutionalEmail({
    kind: "email_verification",
    to: created.user.email,
    subject: "Welcome to the Thuggee and Dacoity Department (TDD)",
    previewText: "Your TDD reader account has been created.",
    heading: "Reader Account Created",
    bodyParagraphs: [
      `Dear ${created.user.fullName},`,
      "Your reader account with the Thuggee and Dacoity Department (TDD) has been established. You can bookmark research analyses and manage your briefing preferences.",
    ],
    ctaLabel: "Explore Research",
    ctaUrl: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/research`,
  });

  const isHttps = req.url.startsWith("https://") || req.headers.get("x-forwarded-proto") === "https";
  const res = NextResponse.json({ user: created.user }, { status: 201 });
  if (created.token) {
    res.cookies.set(SESSION_COOKIE_NAME, created.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  return res;
}
