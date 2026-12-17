import { NextResponse } from "next/server";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { verifyNewsletterToken } from "@/lib/services/repository";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token");
  if (!token) {
    return NextResponse.redirect(new URL("/dispatch-registry?status=invalid", req.url));
  }

  const sub = await verifyNewsletterToken(token);
  if (!sub) {
    return NextResponse.redirect(new URL("/dispatch-registry?status=invalid", req.url));
  }

  await sendInstitutionalEmail({
    kind: "newsletter_welcome",
    to: sub.email,
    subject: "TDD Subscription Confirmed — Insight Unveiled",
    previewText: "Your email is verified and your TDD subscription is active.",
    heading: "Subscription Confirmed",
    bodyParagraphs: [
      `Dear ${sub.fullName || "Reader"},`,
      "Your email address has been verified. You will receive curated TDD research briefings matching your interests.",
    ],
  });

  return NextResponse.redirect(new URL("/dispatch-registry?status=verified", req.url));
}
