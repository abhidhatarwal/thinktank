import { NextResponse } from "next/server";
import { renderSafeMarkdownHtml } from "@/lib/security";
import { AuthError, requireRole } from "@/lib/services/auth";
import { sendInstitutionalEmail } from "@/lib/services/email";
import {
  createNewsletterCampaign,
  listNewsletterCampaignsAdmin,
  listNewsletterSubscribersAdmin,
} from "@/lib/services/repository";
import { newsletterCampaignSchema } from "@/lib/validation";

export async function GET() {
  try {
    await requireRole("admin");
    const [campaigns, subscribers] = await Promise.all([
      listNewsletterCampaignsAdmin(),
      listNewsletterSubscribersAdmin(),
    ]);
    return NextResponse.json({ campaigns, subscribers });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load newsletter data." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireRole("admin");
    const body = await req.json().catch(() => null);
    const parsed = newsletterCampaignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
    }

    const bodyHtml = renderSafeMarkdownHtml(parsed.data.bodyMarkdown);
    const activeSubscribers = (await listNewsletterSubscribersAdmin()).filter((s) => s.status === "active");

    let status: "draft" | "scheduled" | "sent" = "draft";
    let deliveredCount = 0;
    let failedCount = 0;

    if (parsed.data.action === "schedule") {
      status = "scheduled";
    } else if (parsed.data.action === "send_now") {
      status = "sent";
      for (const sub of activeSubscribers) {
        const res = await sendInstitutionalEmail({
          kind: "newsletter_campaign",
          to: sub.email,
          subject: parsed.data.subject,
          previewText: parsed.data.previewText || parsed.data.subject,
          heading: parsed.data.subject,
          bodyParagraphs: [parsed.data.bodyMarkdown],
        });
        if (res.status === "failed") failedCount++;
        else deliveredCount++;
      }
    }

    const campaign = await createNewsletterCampaign(session.user, {
      subject: parsed.data.subject,
      previewText: parsed.data.previewText,
      bodyMarkdown: parsed.data.bodyMarkdown,
      bodyHtml,
      selectedArticleIds: parsed.data.selectedArticleIds,
      selectedPublicationIds: parsed.data.selectedPublicationIds,
      status,
      scheduledFor: parsed.data.scheduledFor,
      recipientCount: parsed.data.action === "send_now" ? activeSubscribers.length : 0,
      deliveredCount,
      failedCount,
    });

    return NextResponse.json({ campaign }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to create campaign." }, { status: 500 });
  }
}
