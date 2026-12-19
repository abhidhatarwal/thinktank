import type { PortalVisibilityMap } from "./portal-visibility";

export type RoleSlug = "super_admin" | "admin" | "editor" | "researcher" | "subscriber";

export type ArticleStatus =
  | "draft"
  | "submitted_for_review"
  | "under_editorial_review"
  | "revision_required"
  | "approved"
  | "scheduled"
  | "published"
  | "archived";

export type ArticleType = "analysis" | "perspective" | "briefing" | "investigation" | "commentary";

export type ContributorRoleTitle =
  | "Founder"
  | "Director"
  | "Research Director"
  | "Senior Research Fellow"
  | "Research Fellow"
  | "Associate Fellow"
  | "Visiting Fellow"
  | "Research Associate"
  | "Guest Contributor"
  | "Editorial Board Member";

export type VerificationStatus =
  | "verified_public_record"
  | "corroborated_osint"
  | "developing_unverified"
  | "archived_record";

export type ConfidenceLevel = "High" | "Moderate" | "Low" | "Preliminary";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  roleSlug: RoleSlug;
  title?: string;
  bio?: string;
  avatarUrl?: string;
  isActive: boolean;
  emailVerified: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
}

export interface ResearchArea {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  overview: string;
  keyQuestions: string[];
  iconName: string;
  displayOrder: number;
  isFeatured: boolean;
  isActive: boolean;
  seoTitle?: string;
  seoDescription?: string;
}

export interface ArticleCategory {
  id: string;
  slug: string;
  name: string;
  description?: string;
  researchAreaId?: string | null;
  displayOrder: number;
  isActive: boolean;
}

export interface ArticleTag {
  id: string;
  slug: string;
  name: string;
  description?: string;
}

export interface Contributor {
  id: string;
  slug: string;
  fullName: string;
  roleTitle: ContributorRoleTitle;
  positionSummary: string;
  biography: string;
  photoUrl?: string | null;
  academicQualifications?: string | null;
  professionalExperience?: string | null;
  researchInterests: string[];
  linkedinUrl?: string | null;
  websiteUrl?: string | null;
  email?: string | null;
  isDemonstration: boolean;
  isActive: boolean;
  isFeatured: boolean;
  displayOrder: number;
}

export interface FootnoteItem {
  id: string;
  text: string;
}

export interface CitationItem {
  key: string;
  citation: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  abstract: string;
  bodyMarkdown: string;
  coverImageUrl?: string | null;
  coverImageAlt?: string | null;
  coverImageCaption?: string | null;
  coverImageCredit?: string | null;
  contributorId?: string | null;
  authorName?: string;
  authorRoleTitle?: string;
  authorBio?: string;
  authorPhotoUrl?: string | null;
  categoryId?: string | null;
  categoryName?: string;
  categorySlug?: string;
  researchAreaId?: string | null;
  researchAreaName?: string;
  tags?: string[];
  status: ArticleStatus;
  articleType: ArticleType;
  isFeatured: boolean;
  isTddPerspective: boolean;
  isDemonstration?: boolean;
  readingTimeMinutes: number;
  footnotes: FootnoteItem[];
  citations: CitationItem[];
  bibliography: string[];
  pdfUrl?: string | null;
  viewCount: number;
  publishedAt?: string | null;
  scheduledFor?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoKeywords?: string[];
  canonicalUrl?: string | null;
  ogImageUrl?: string | null;
  isIndexable: boolean;
  createdBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleVersion {
  id: string;
  articleId: string;
  versionNumber: number;
  title: string;
  subtitle?: string | null;
  abstract?: string | null;
  bodyMarkdown: string;
  status: ArticleStatus;
  changeSummary?: string | null;
  createdBy?: string | null;
  createdAt: string;
}

export interface EditorialReview {
  id: string;
  articleId: string;
  articleTitle?: string;
  reviewerId?: string | null;
  reviewerName?: string | null;
  fromStatus: ArticleStatus;
  toStatus: ArticleStatus;
  decision: string;
  notes: string;
  createdAt: string;
}

export interface PublicationCategory {
  id: string;
  slug: string;
  name: string;
  description?: string;
  displayOrder: number;
}

export interface Publication {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  abstract: string;
  categoryId?: string | null;
  categoryName?: string;
  categorySlug?: string;
  researchAreaId?: string | null;
  researchAreaName?: string;
  authorName: string;
  contributorId?: string | null;
  coAuthors: string[];
  coverImageUrl?: string | null;
  pdfStoragePath?: string | null;
  pdfUrl?: string | null;
  fileSizeBytes?: number | null;
  pageCount?: number | null;
  publicationYear: number;
  publishedAt?: string | null;
  doi?: string | null;
  keywords: string[];
  citationApa?: string | null;
  citationChicago?: string | null;
  citationMla?: string | null;
  isPublic: boolean;
  isFeatured: boolean;
  isDemonstration?: boolean;
  status: "draft" | "published" | "archived";
  downloadCount: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Region {
  id: string;
  slug: string;
  name: string;
  summary: string;
  strategicSignificance?: string;
  keyDynamics: string[];
  displayOrder: number;
}

export interface CountryProfile {
  id: string;
  slug: string;
  name: string;
  isoCode: string;
  regionId?: string | null;
  regionName?: string;
  capital?: string | null;
  populationEstimate?: string | null;
  gdpNominalEstimate?: string | null;
  overview: string;
  politicalSystem: string;
  economySummary: string;
  foreignRelations: string;
  strategicPartnerships: string;
  defencePolicy: string;
  majorDevelopments: string[];
  historicalContext: string;
  indicators: Record<string, number>;
  status: "draft" | "published" | "archived";
  isDemonstration: boolean;
  lastReviewedAt?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export interface IntelligenceSource {
  id: string;
  sourceName: string;
  sourceType: string;
  sourceUrl?: string | null;
  publicationDate?: string | null;
  reliabilityNote?: string | null;
}

export interface IntelligenceEntry {
  id: string;
  slug: string;
  headline: string;
  entryType: "situation_monitor" | "osint_research";
  countryOrRegion: string;
  regionId?: string | null;
  countryId?: string | null;
  subject: string;
  occurredAt: string;
  verificationStatus: VerificationStatus;
  confidenceAssessment: ConfidenceLevel;
  analyticalContext: string;
  verificationMethodology?: string | null;
  geolocationNote?: string | null;
  sources: IntelligenceSource[];
  isDemonstration?: boolean;
  status: "draft" | "published" | "archived";
  createdAt: string;
}

export interface DatasetSource {
  id: string;
  sourceTitle: string;
  publisher: string;
  sourceUrl?: string | null;
  accessedDate?: string | null;
}

export interface Dataset {
  id: string;
  slug: string;
  title: string;
  category: string;
  description: string;
  methodology: string;
  limitations: string;
  coveragePeriod: string;
  lastUpdatedLabel: string;
  chartType: "bar" | "line" | "doughnut" | "radar";
  seriesData: {
    labels: string[];
    datasets: Array<{ label: string; data: number[] }>;
  };
  tabularData: Array<Record<string, string | number>>;
  sources: DatasetSource[];
  isDemonstration?: boolean;
  status: "draft" | "published" | "archived";
}

export interface TimelineEvent {
  id: string;
  eventDateLabel: string;
  sortDate: string;
  title: string;
  summary: string;
  sourceCitation?: string | null;
}

export interface Timeline {
  id: string;
  slug: string;
  title: string;
  description: string;
  regionId?: string | null;
  events: TimelineEvent[];
  isDemonstration?: boolean;
  status: "draft" | "published" | "archived";
}

export interface EventSpeaker {
  id: string;
  contributorId?: string | null;
  speakerName: string;
  speakerRole: string;
  organisation?: string | null;
}

export interface TddEvent {
  id: string;
  slug: string;
  title: string;
  eventType:
    | "Webinar"
    | "Roundtable"
    | "Research Discussion"
    | "Public Lecture"
    | "Conference"
    | "Panel Discussion"
    | "Workshop";
  description: string;
  coverImageUrl?: string | null;
  startsAt: string;
  endsAt?: string | null;
  timezone: string;
  format: "Online" | "In-Person" | "Hybrid";
  venueDetails?: string | null;
  privateMeetingLink?: string | null;
  registrationLimit: number;
  registrationCount?: number;
  status: "draft" | "upcoming" | "registration_closed" | "completed" | "cancelled";
  isDemonstration: boolean;
  speakers: EventSpeaker[];
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export interface EventRegistration {
  id: string;
  eventId: string;
  eventTitle?: string;
  fullName: string;
  email: string;
  organisation?: string | null;
  roleTitle?: string | null;
  notes?: string | null;
  approvalStatus: "pending" | "approved" | "declined" | "cancelled";
  registeredAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  fullName?: string | null;
  researchInterests: string[];
  status: "pending_verification" | "active" | "unsubscribed" | "bounced";
  verificationToken?: string | null;
  unsubscribeToken: string;
  verifiedAt?: string | null;
  unsubscribedAt?: string | null;
  consentGiven: boolean;
  consentTimestamp?: string | null;
  createdAt: string;
}

export interface NewsletterCampaign {
  id: string;
  subject: string;
  previewText?: string | null;
  bodyHtml: string;
  bodyMarkdown?: string | null;
  selectedArticleIds: string[];
  selectedPublicationIds: string[];
  status: "draft" | "scheduled" | "sending" | "sent" | "failed";
  scheduledFor?: string | null;
  sentAt?: string | null;
  recipientCount: number;
  deliveredCount: number;
  bouncedCount: number;
  failedCount: number;
  createdAt: string;
}

export interface ContactEnquiry {
  id: string;
  fullName: string;
  email: string;
  organisation?: string | null;
  subject: string;
  category:
    | "General Enquiries"
    | "Research Collaboration"
    | "Media Enquiries"
    | "Academic Partnerships"
    | "Guest Contributions"
    | "Internship Applications"
    | "Event Invitations"
    | "Other";
  message: string;
  status: "new" | "in_review" | "responded" | "archived" | "spam";
  adminNotes?: string | null;
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  fileName: string;
  storageBucket: string;
  storagePath: string;
  publicUrl?: string | null;
  mimeType: string;
  fileSizeBytes: number;
  altText?: string | null;
  caption?: string | null;
  credit?: string | null;
  isPrivate: boolean;
  createdAt: string;
}

export interface WebsitePage {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  contentMarkdown: string;
  pageType: "institutional" | "legal" | "landing";
  isPublished: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  canonicalUrl?: string | null;
  updatedAt: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  location: "header" | "footer_research" | "footer_about" | "footer_publications" | "footer_legal";
  displayOrder: number;
  isVisible: boolean;
  openInNewTab: boolean;
}

export interface SiteSettings {
  siteTitle: string;
  siteAbbreviation: string;
  tagline: string;
  heroStatement: string;
  institutionalSummary: string;
  footerDescription: string;
  contactEmail: string;
  pressEmail?: string | null;
  locationLabel?: string | null;
  logoLightUrl: string;
  logoDarkUrl: string;
  faviconUrl: string;
  socialLinkedin?: string | null;
  socialX?: string | null;
  socialInstagram?: string | null;
  socialYoutube?: string | null;
  seoDefaultTitle: string;
  seoDefaultDescription: string;
  seoDefaultOgImage: string;
  featuredArticleIds: string[];
  maintenanceMode: boolean;
  maintenanceMessage: string;
  newsletterDoubleOptIn: boolean;
  demoContentRemoved: boolean;
  portalVisibility?: PortalVisibilityMap;
}

export interface AuditLog {
  id: string;
  actorId?: string | null;
  actorEmail?: string | null;
  actorRole?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface SavedArticle {
  id: string;
  profileId: string;
  articleId: string;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalPageViews: number;
  totalArticleViews: number;
  totalPublicationDownloads: number;
  totalSearches: number;
  topTopics: Array<{ topic: string; count: number }>;
  recentSearches: string[];
}
