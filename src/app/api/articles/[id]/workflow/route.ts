import { NextResponse } from "next/server";
import { AuthError, requireRole } from "@/lib/services/auth";
import { sendInstitutionalEmail } from "@/lib/services/email";
import { transitionArticleWorkflow } from "@/lib/services/repository";
import { editorialDecisionSchema } from "@/lib/validation";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireRole("researcher");
    const { id } = await context.params;
    const body = await req.json().catch(() => null);
    const parsed = editorialDecisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid decision." }, { status: 400 });
    }

    const result = await transitionArticleWorkflow(
      session.user,
      id,
      parsed.data.toStatus,
      parsed.data.notes,
      parsed.data.scheduledFor
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    if (parsed.data.toStatus === "submitted_for_review") {
      await sendInstitutionalEmail({
        kind: "article_submission",
        to: process.env.CONTACT_NOTIFICATION_EMAIL || "editorial@tdd-research.org",
        subject: `Editorial Submission: ${result.article.title}`,
        previewText: `New manuscript submitted for review by ${session.user.fullName}.`,
        heading: "New Article Submitted for Review",
        bodyParagraphs: [
          `${session.user.fullName} submitted "${result.article.title}" for editorial review.`,
          `Editorial note: ${parsed.data.notes}`,
        ],
      });
    } else if (parsed.data.toStatus === "approved" || parsed.data.toStatus === "revision_required") {
      await sendInstitutionalEmail({
        kind: parsed.data.toStatus === "approved" ? "editorial_approval" : "revision_request",
        to: session.user.email,
        subject: `Editorial Update (${parsed.data.toStatus}): ${result.article.title}`,
        previewText: `Editorial decision recorded on "${result.article.title}".`,
        heading: "Editorial Workflow Update",
        bodyParagraphs: [
          `The manuscript "${result.article.title}" has transitioned to: ${parsed.data.toStatus.replace(/_/g, " ")}.`,
          `Reviewer notes: ${parsed.data.notes}`,
        ],
      });
    }

    return NextResponse.json({ article: result.article });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Workflow transition failed." }, { status: 500 });
  }
}
