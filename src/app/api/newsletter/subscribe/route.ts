import { NextResponse } from "next/server";
import { checkRateLimitAsync, hashIpAddress } from "@/lib/security";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { subscribeToNewsletter } from "@/lib/services/repository";
import { newsletterSubscribeSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimitAsync(`newsletter:${hashIpAddress(ip)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded. Please wait briefly." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = newsletterSubscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
  }

  const result = await subscribeToNewsletter({
    email: parsed.data.email,
    fullName: parsed.data.fullName || undefined,
    researchInterests: parsed.data.researchInterests,
    consentGiven: parsed.data.consentGiven,
  });

  if (result.status === "duplicate") {
    return NextResponse.json({ error: result.message }, { status: 409 });
  }

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const sub = result.subscriber;

  if (sub.verificationToken) {
    await sendInstitutionalEmail({
      kind: "newsletter_confirmation",
      to: sub.email,
      subject: "Confirm Your TDD Research Briefing Subscription",
      previewText: "Please verify your email address to activate TDD briefings.",
      heading: "Confirm Your Subscription",
      bodyParagraphs: [
        `Dear ${sub.fullName || "Reader"},`,
        "Thank you for subscribing to briefings from the Thuggee and Dacoity Department (TDD). Please confirm your email address to complete double opt-in verification.",
      ],
      ctaLabel: "Confirm Subscription",
      ctaUrl: `${baseUrl}/api/newsletter/verify?token=${sub.verificationToken}`,
      footerNote: `Unsubscribe anytime: ${baseUrl}/api/newsletter/unsubscribe?token=${sub.unsubscribeToken}`,
    });
  } else {
    await sendInstitutionalEmail({
      kind: "newsletter_welcome",
      to: sub.email,
      subject: "Welcome to TDD Briefings — Insight Unveiled",
      previewText: "Your subscription to TDD briefings is now active.",
      heading: "Welcome to TDD Briefings",
      bodyParagraphs: [
        `Dear ${sub.fullName || "Reader"},`,
        "You are now subscribed to curated research, strategic analysis, and publication alerts from the Thuggee and Dacoity Department.",
      ],
      ctaLabel: "Browse Latest Research",
      ctaUrl: `${baseUrl}/research`,
    });
  }

  return NextResponse.json(
    {
      status: sub.status,
      message: sub.verificationToken
        ? "Subscription recorded. Please check your email to confirm your subscription."
        : "Subscription active. Welcome to TDD briefings.",
      verificationUrl:
        process.env.NODE_ENV !== "production" && sub.verificationToken
          ? `/api/newsletter/verify?token=${sub.verificationToken}`
          : undefined,
    },
    { status: 201 }
  );
}
