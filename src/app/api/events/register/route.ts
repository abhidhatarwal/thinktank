import { NextResponse } from "next/server";
import { checkRateLimitAsync, hashIpAddress } from "@/lib/security";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { registerForEvent } from "@/lib/services/repository";
import { eventRegistrationSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const rl = await checkRateLimitAsync(`event_reg:${hashIpAddress(ip)}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded. Please try again shortly." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = eventRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
  }

  const result = await registerForEvent(parsed.data);
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  await sendInstitutionalEmail({
    kind: "event_registration",
    to: result.registration.email,
    subject: `Registration Received: ${result.event.title}`,
    previewText: `Your registration for ${result.event.title} is pending review.`,
    heading: "Event Registration Received",
    bodyParagraphs: [
      `Dear ${result.registration.fullName},`,
      `Thank you for registering for "${result.event.title}" (${result.event.eventType}, ${result.event.format}).`,
      "Your registration is currently pending confirmation. If the session uses a private meeting link, access details will be issued upon approval.",
    ],
  });

  return NextResponse.json(
    {
      registration: result.registration,
      message: "Registration submitted. Private meeting links are released only upon approval.",
    },
    { status: 201 }
  );
}
