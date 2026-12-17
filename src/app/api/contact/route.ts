import { NextResponse } from "next/server";
import { checkRateLimitAsync, hashIpAddress } from "@/lib/security";
import { AuthError, requireRole } from "@/lib/services/auth";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { createContactEnquiry, listContactEnquiriesAdmin } from "@/lib/services/repository";
import { contactEnquirySchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireRole("admin");
    const items = await listContactEnquiriesAdmin();
    return NextResponse.json({ items });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load enquiries." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimitAsync(`contact:${hashIpAddress(ip)}`, 6, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many submissions. Please wait before trying again." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = contactEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
  }

  const enquiry = await createContactEnquiry({
    fullName: parsed.data.fullName,
    email: parsed.data.email,
    organisation: parsed.data.organisation || undefined,
    subject: parsed.data.subject,
    category: parsed.data.category,
    message: parsed.data.message,
  });

  await Promise.all([
    sendInstitutionalEmail({
      kind: "contact_confirmation",
      to: enquiry.email,
      subject: `Enquiry Received (${enquiry.category}): ${enquiry.subject}`,
      previewText: "Thank you for contacting the Thuggee and Dacoity Department.",
      heading: "Enquiry Confirmation",
      bodyParagraphs: [
        `Dear ${enquiry.fullName},`,
        `We have received your enquiry under "${enquiry.category}" regarding "${enquiry.subject}".`,
        "Our institutional desk reviews submissions in order of receipt and will respond where appropriate.",
      ],
    }),
    sendInstitutionalEmail({
      kind: "contact_admin_notification",
      to: process.env.CONTACT_NOTIFICATION_EMAIL || "editorial@thetdd.online",
      subject: `[TDD Contact] ${enquiry.category}: ${enquiry.subject}`,
      previewText: `New contact enquiry from ${enquiry.fullName}.`,
      heading: "New Contact Enquiry Received",
      bodyParagraphs: [
        `Category: ${enquiry.category}`,
        `From: ${enquiry.fullName} (${enquiry.email})${enquiry.organisation ? ` · ${enquiry.organisation}` : ""}`,
        `Subject: ${enquiry.subject}`,
        enquiry.message,
      ],
    }),
  ]);

  return NextResponse.json({ id: enquiry.id, status: enquiry.status }, { status: 201 });
}
