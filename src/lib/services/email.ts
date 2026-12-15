import { Resend } from "resend";
import { TddInstitutionalEmail } from "@/emails/TddEmailTemplates";
import { isResendConfigured } from "../supabase/config";

export type TransactionalEmailKind =
  | "newsletter_confirmation"
  | "newsletter_welcome"
  | "password_reset"
  | "email_verification"
  | "contact_confirmation"
  | "contact_admin_notification"
  | "article_submission"
  | "editorial_approval"
  | "revision_request"
  | "event_registration"
  | "event_cancellation"
  | "contributor_invitation"
  | "newsletter_campaign";

export interface SendEmailPayload {
  kind: TransactionalEmailKind;
  to: string;
  subject: string;
  previewText: string;
  heading: string;
  bodyParagraphs: string[];
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}

export interface EmailSendResult {
  status: "sent" | "queued_pending_credentials" | "failed";
  providerId?: string;
  error?: string;
}

export async function sendInstitutionalEmail(payload: SendEmailPayload): Promise<EmailSendResult> {
  if (!isResendConfigured()) {
    return {
      status: "queued_pending_credentials",
      error: "RESEND_API_KEY not configured; transactional email recorded without external dispatch.",
    };
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const from = process.env.RESEND_FROM_EMAIL || "TDD Research Desk <notifications@tdd-research.org>";
    const { data, error } = await resend.emails.send({
      from,
      to: payload.to,
      subject: payload.subject,
      react: TddInstitutionalEmail({
        previewText: payload.previewText,
        heading: payload.heading,
        bodyParagraphs: payload.bodyParagraphs,
        ctaLabel: payload.ctaLabel,
        ctaUrl: payload.ctaUrl,
        footerNote: payload.footerNote,
      }),
    });

    if (error) {
      return { status: "failed", error: error.message };
    }
    return { status: "sent", providerId: data?.id };
  } catch (err) {
    return { status: "failed", error: err instanceof Error ? err.message : "Email dispatch failed" };
  }
}
