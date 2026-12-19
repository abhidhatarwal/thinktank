import { z } from "zod";
import { isSafeHttpOrRelativeUrl } from "./security";

const safeUrlField = z
  .string()
  .trim()
  .max(500)
  .refine((val) => isSafeHttpOrRelativeUrl(val), "URL must use http(s):// or an internal / path.")
  .optional()
  .nullable();

const safeExternalUrlField = z
  .string()
  .trim()
  .max(500)
  .refine((val) => !val || /^https?:\/\//i.test(val), "External URL must start with http:// or https://.")
  .optional()
  .nullable();

export const strongPasswordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters.")
  .max(128, "Password must not exceed 128 characters.")
  .regex(/[A-Z]/, "Password must include an uppercase letter.")
  .regex(/[0-9]/, "Password must include a number.");

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  password: strongPasswordSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().max(512).optional(),
  code: z.string().trim().max(512).optional(),
  tokenHash: z.string().trim().max(512).optional(),
  password: strongPasswordSchema,
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export const newsletterSubscribeSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  fullName: z.string().trim().max(120).optional().or(z.literal("")),
  researchInterests: z.array(z.string().trim().max(80)).max(10).optional().default([]),
  consentGiven: z.literal(true, {
    error: "Explicit consent is required to subscribe.",
  }),
  website: z.string().max(0).optional(), // honeypot
});

export const contactEnquirySchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Please provide a valid email address."),
  organisation: z.string().trim().max(150).optional().or(z.literal("")),
  subject: z.string().trim().min(4, "Subject must be at least 4 characters.").max(200),
  category: z.enum([
    "General Enquiries",
    "Research Collaboration",
    "Media Enquiries",
    "Academic Partnerships",
    "Guest Contributions",
    "Internship Applications",
    "Event Invitations",
    "Other",
  ]),
  message: z.string().trim().min(20, "Message must be at least 20 characters.").max(5000),
  honeypot: z.string().max(0).optional(),
});

export const eventRegistrationSchema = z.object({
  eventId: z.string().min(1),
  fullName: z.string().trim().min(2, "Full name is required.").max(120),
  email: z.string().trim().email("Please enter a valid email address."),
  organisation: z.string().trim().max(150).optional().or(z.literal("")),
  roleTitle: z.string().trim().max(120).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const articleUpsertSchema = z.object({
  title: z.string().trim().min(5, "Headline must be at least 5 characters.").max(240),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(200)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  subtitle: z.string().trim().max(320).optional().nullable(),
  abstract: z.string().trim().min(20, "Abstract must be at least 20 characters.").max(1500),
  bodyMarkdown: z.string().trim().min(40, "Article body is too short."),
  coverImageUrl: safeUrlField,
  coverImageAlt: z.string().trim().max(240).optional().nullable(),
  coverImageCaption: z.string().trim().max(300).optional().nullable(),
  coverImageCredit: z.string().trim().max(200).optional().nullable(),
  contributorId: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  researchAreaId: z.string().optional().nullable(),
  tags: z.array(z.string().trim().max(60)).optional().default([]),
  articleType: z.enum(["analysis", "perspective", "briefing", "investigation", "commentary"]).default("analysis"),
  status: z
    .enum([
      "draft",
      "submitted_for_review",
      "under_editorial_review",
      "revision_required",
      "approved",
      "scheduled",
      "published",
      "archived",
    ])
    .default("draft"),
  isFeatured: z.boolean().optional().default(false),
  isTddPerspective: z.boolean().optional().default(false),
  readingTimeMinutes: z.number().int().min(1).max(180).optional().default(6),
  footnotes: z
    .array(z.object({ id: z.string(), text: z.string() }))
    .optional()
    .default([]),
  citations: z
    .array(z.object({ key: z.string(), citation: z.string() }))
    .optional()
    .default([]),
  bibliography: z.array(z.string()).optional().default([]),
  scheduledFor: z.string().optional().nullable(),
  seoTitle: z.string().trim().max(120).optional().nullable(),
  seoDescription: z.string().trim().max(320).optional().nullable(),
  seoKeywords: z.array(z.string()).optional().default([]),
  canonicalUrl: safeExternalUrlField,
  isIndexable: z.boolean().optional().default(true),
  changeSummary: z.string().trim().max(240).optional(),
});

export const editorialDecisionSchema = z.object({
  toStatus: z.enum([
    "draft",
    "submitted_for_review",
    "under_editorial_review",
    "revision_required",
    "approved",
    "scheduled",
    "published",
    "archived",
  ]),
  notes: z.string().trim().min(3, "Editorial note is required.").max(2000),
  scheduledFor: z.string().optional().nullable(),
});

export const publicationUpsertSchema = z.object({
  title: z.string().trim().min(4).max(240),
  slug: z.string().trim().min(3).max(200).regex(/^[a-z0-9-]+$/),
  subtitle: z.string().trim().max(300).optional().nullable(),
  abstract: z.string().trim().min(20).max(2500),
  categoryId: z.string().optional().nullable(),
  researchAreaId: z.string().optional().nullable(),
  authorName: z.string().trim().min(2).max(160),
  contributorId: z.string().optional().nullable(),
  coAuthors: z.array(z.string()).optional().default([]),
  coverImageUrl: safeUrlField,
  pdfStoragePath: z.string().optional().nullable(),
  pdfUrl: safeUrlField,
  fileSizeBytes: z.number().optional().nullable(),
  pageCount: z.number().int().min(1).max(2000).optional().nullable(),
  publicationYear: z.number().int().min(1900).max(2100),
  doi: z.string().trim().max(120).optional().nullable(),
  keywords: z.array(z.string()).optional().default([]),
  citationApa: z.string().optional().nullable(),
  citationChicago: z.string().optional().nullable(),
  citationMla: z.string().optional().nullable(),
  isPublic: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  status: z.enum(["draft", "published", "archived"]).default("published"),
});

export const contributorUpsertSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(3).max(160).regex(/^[a-z0-9-]+$/),
  roleTitle: z.enum([
    "Founder",
    "Director",
    "Research Director",
    "Senior Research Fellow",
    "Research Fellow",
    "Associate Fellow",
    "Visiting Fellow",
    "Research Associate",
    "Guest Contributor",
    "Editorial Board Member",
  ]),
  positionSummary: z.string().trim().min(4).max(240),
  biography: z.string().trim().min(20).max(4000),
  photoUrl: safeUrlField,
  academicQualifications: z.string().max(1000).optional().nullable(),
  professionalExperience: z.string().max(2000).optional().nullable(),
  researchInterests: z.array(z.string()).optional().default([]),
  linkedinUrl: safeExternalUrlField,
  websiteUrl: safeExternalUrlField,
  isDemonstration: z.boolean().default(false),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export const eventUpsertSchema = z.object({
  title: z.string().trim().min(4).max(240),
  slug: z.string().trim().min(3).max(200).regex(/^[a-z0-9-]+$/),
  eventType: z.enum([
    "Webinar",
    "Roundtable",
    "Research Discussion",
    "Public Lecture",
    "Conference",
    "Panel Discussion",
    "Workshop",
  ]),
  description: z.string().trim().min(20).max(4000),
  startsAt: z.string().min(8),
  endsAt: z.string().optional().nullable(),
  timezone: z.string().default("UTC"),
  format: z.enum(["Online", "In-Person", "Hybrid"]).default("Online"),
  venueDetails: z.string().max(400).optional().nullable(),
  privateMeetingLink: safeExternalUrlField,
  registrationLimit: z.number().int().min(1).max(10000).default(150),
  status: z.enum(["draft", "upcoming", "registration_closed", "completed", "cancelled"]).default("upcoming"),
  isDemonstration: z.boolean().default(false),
  speakers: z
    .array(
      z.object({
        speakerName: z.string().min(2),
        speakerRole: z.string().min(2),
        organisation: z.string().optional().nullable(),
      })
    )
    .optional()
    .default([]),
});

export const newsletterCampaignSchema = z.object({
  subject: z.string().trim().min(4).max(200),
  previewText: z.string().trim().max(240).optional().nullable(),
  bodyMarkdown: z.string().trim().min(20),
  selectedArticleIds: z.array(z.string()).optional().default([]),
  selectedPublicationIds: z.array(z.string()).optional().default([]),
  action: z.enum(["save_draft", "schedule", "send_now"]).default("save_draft"),
  scheduledFor: z.string().optional().nullable(),
});

export const siteSettingsUpdateSchema = z.object({
  siteTitle: z.string().trim().min(2).max(160),
  siteAbbreviation: z.string().trim().min(2).max(16),
  tagline: z.string().trim().min(2).max(160),
  heroStatement: z.string().trim().min(10).max(600),
  institutionalSummary: z.string().trim().min(20).max(2000),
  footerDescription: z.string().trim().min(10).max(600),
  contactEmail: z.string().trim().email(),
  pressEmail: z.string().trim().email().optional().nullable().or(z.literal("")),
  socialLinkedin: safeExternalUrlField,
  socialX: safeExternalUrlField,
  socialInstagram: safeExternalUrlField,
  socialYoutube: safeExternalUrlField,
  seoDefaultTitle: z.string().trim().min(4).max(160),
  seoDefaultDescription: z.string().trim().min(10).max(320),
  maintenanceMode: z.boolean().default(false),
  maintenanceMessage: z.string().trim().max(500).default("Scheduled maintenance in progress."),
  newsletterDoubleOptIn: z.boolean().default(true),
  portalVisibility: z.record(z.string(), z.unknown()).optional(),
});
