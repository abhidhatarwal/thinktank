import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireRole } from "@/lib/services/auth";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { updateRegistrationApproval } from "@/lib/services/repository";

const patchSchema = z.object({
  approvalStatus: z.enum(["pending", "approved", "declined", "cancelled"]),
});

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireRole("admin");
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid approval status." }, { status: 400 });
    }

    const updated = await updateRegistrationApproval(session.user, id, parsed.data.approvalStatus);
    if (!updated) {
      return NextResponse.json({ error: "Registration not found." }, { status: 404 });
    }

    if (parsed.data.approvalStatus === "approved") {
      await sendInstitutionalEmail({
        kind: "event_registration",
        to: updated.registration.email,
        subject: `Registration Approved: ${updated.registration.eventTitle}`,
        previewText: "Your TDD event registration has been approved.",
        heading: "Event Registration Approved",
        bodyParagraphs: [
          `Dear ${updated.registration.fullName},`,
          `Your registration for "${updated.registration.eventTitle}" has been approved.`,
          updated.privateMeetingLink
            ? `Private briefing link: ${updated.privateMeetingLink}`
            : "Venue and session details are available on the event page.",
        ],
      });
    } else if (parsed.data.approvalStatus === "cancelled" || parsed.data.approvalStatus === "declined") {
      await sendInstitutionalEmail({
        kind: "event_cancellation",
        to: updated.registration.email,
        subject: `Event Registration Update: ${updated.registration.eventTitle}`,
        previewText: "Update regarding your TDD event registration.",
        heading: "Event Registration Status Update",
        bodyParagraphs: [
          `Dear ${updated.registration.fullName},`,
          `Your registration status for "${updated.registration.eventTitle}" is now: ${parsed.data.approvalStatus}.`,
        ],
      });
    }

    return NextResponse.json(updated);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to update registration." }, { status: 500 });
  }
}
