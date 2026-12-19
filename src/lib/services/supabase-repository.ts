import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { buildAnalyticsSummary, createInitialSeedData } from "../data/seed-data";
import { buildCitations, canActorAssignRole, canTransitionArticleStatus, estimateReadingTimeMinutes, hasMinimumRole } from "../security";
import { createSupabaseAdminClient, createSupabaseServerClient } from "../supabase/server";
import type {
  AnalyticsSummary,
  Article,
  ArticleCategory,
  ArticleStatus,
  ArticleTag,
  ArticleVersion,
  AuditLog,
  ContactEnquiry,
  Contributor,
  ContributorRoleTitle,
  CountryProfile,
  Dataset,
  EditorialReview,
  EventRegistration,
  IntelligenceEntry,
  MediaAsset,
  NavigationItem,
  NewsletterCampaign,
  NewsletterSubscriber,
  Publication,
  PublicationCategory,
  Region,
  ResearchArea,
  RoleSlug,
  SiteSettings,
  TddEvent,
  Timeline,
  UserProfile,
  WebsitePage,
} from "../types";
import type { SearchResultItem } from "./repository";

async function getDbClient(): Promise<SupabaseClient> {
  const admin = createSupabaseAdminClient();
  if (admin) return admin;

  try {
    const server = await createSupabaseServerClient();
    if (server) return server;
  } catch {
    // Fallback outside Next.js request context (e.g., build/scripts)
  }

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

async function logAudit(
  db: SupabaseClient,
  actor: UserProfile,
  action: string,
  resourceType: string,
  resourceId: string,
  metadata: Record<string, unknown> = {}
) {
  await db.from("audit_logs").insert({
    actor_id: actor.id,
    actor_email: actor.email,
    actor_role: actor.roleSlug,
    action,
    resource_type: resourceType,
    resource_id: resourceId,
    metadata,
  });
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapArticleRow(
  row: any,
  contributors: Map<string, any>,
  categories: Map<string, any>,
  areas: Map<string, any>
): Article {
  const contrib = row.contributor_id ? contributors.get(row.contributor_id) : undefined;
  const cat = row.category_id ? categories.get(row.category_id) : undefined;
  const area = row.research_area_id ? areas.get(row.research_area_id) : undefined;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle ?? null,
    abstract: row.abstract,
    bodyMarkdown: row.body_markdown,
    coverImageUrl: row.cover_image_url ?? null,
    coverImageAlt: row.cover_image_alt ?? null,
    coverImageCaption: row.cover_image_caption ?? null,
    coverImageCredit: row.cover_image_credit ?? null,
    contributorId: row.contributor_id ?? null,
    authorName: contrib?.full_name ?? "TDD Research Desk",
    authorRoleTitle: contrib?.role_title ?? "Research Fellow",
    authorBio: contrib?.position_summary ?? undefined,
    authorPhotoUrl: contrib?.photo_url ?? null,
    categoryId: row.category_id ?? null,
    categoryName: cat?.name ?? "Strategic Affairs",
    categorySlug: cat?.slug ?? "strategic-affairs",
    researchAreaId: row.research_area_id ?? null,
    researchAreaName: area?.name ?? undefined,
    tags: [],
    status: row.status as ArticleStatus,
    articleType: row.article_type,
    isFeatured: Boolean(row.is_featured),
    isTddPerspective: Boolean(row.is_tdd_perspective),
    readingTimeMinutes: row.reading_time_minutes ?? 6,
    footnotes: Array.isArray(row.footnotes) ? row.footnotes : [],
    citations: Array.isArray(row.citations) ? row.citations : [],
    bibliography: Array.isArray(row.bibliography) ? row.bibliography : [],
    pdfUrl: row.pdf_url ?? null,
    viewCount: row.view_count ?? 0,
    publishedAt: row.published_at ?? null,
    scheduledFor: row.scheduled_for ?? null,
    seoTitle: row.seo_title ?? null,
    seoDescription: row.seo_description ?? null,
    seoKeywords: Array.isArray(row.seo_keywords) ? row.seo_keywords : [],
    canonicalUrl: row.canonical_url ?? null,
    ogImageUrl: row.og_image_url ?? null,
    isIndexable: row.is_indexable ?? true,
    createdBy: row.created_by ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPublicationRow(
  row: any,
  categories: Map<string, any>,
  areas: Map<string, any>
): Publication {
  const cat = row.category_id ? categories.get(row.category_id) : undefined;
  const area = row.research_area_id ? areas.get(row.research_area_id) : undefined;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle ?? null,
    abstract: row.abstract,
    categoryId: row.category_id ?? null,
    categoryName: cat?.name ?? "Research Papers",
    categorySlug: cat?.slug ?? "research-papers",
    researchAreaId: row.research_area_id ?? null,
    researchAreaName: area?.name ?? undefined,
    authorName: row.author_name,
    contributorId: row.contributor_id ?? null,
    coAuthors: Array.isArray(row.co_authors) ? row.co_authors : [],
    coverImageUrl: row.cover_image_url ?? null,
    pdfStoragePath: row.pdf_storage_path ?? null,
    pdfUrl: row.pdf_url ?? `/api/publications/${row.id}/download`,
    fileSizeBytes: row.file_size_bytes ?? null,
    pageCount: row.page_count ?? null,
    publicationYear: row.publication_year,
    publishedAt: row.published_at ?? null,
    doi: row.doi ?? null,
    keywords: Array.isArray(row.keywords) ? row.keywords : [],
    citationApa: row.citation_apa ?? null,
    citationChicago: row.citation_chicago ?? null,
    citationMla: row.citation_mla ?? null,
    isPublic: Boolean(row.is_public),
    isFeatured: Boolean(row.is_featured),
    status: row.status,
    downloadCount: row.download_count ?? 0,
    seoTitle: row.seo_title ?? null,
    seoDescription: row.seo_description ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapContributorRow(row: any): Contributor {
  return {
    id: row.id,
    slug: row.slug,
    fullName: row.full_name,
    roleTitle: row.role_title as ContributorRoleTitle,
    positionSummary: row.position_summary,
    biography: row.biography,
    photoUrl: row.photo_url ?? null,
    academicQualifications: row.academic_qualifications ?? null,
    professionalExperience: row.professional_experience ?? null,
    researchInterests: Array.isArray(row.research_interests) ? row.research_interests : [],
    linkedinUrl: row.linkedin_url ?? null,
    websiteUrl: row.website_url ?? null,
    email: row.email ?? null,
    isDemonstration: Boolean(row.is_demonstration),
    isActive: Boolean(row.is_active),
    isFeatured: Boolean(row.is_featured),
    displayOrder: row.display_order ?? 0,
  };
}

function mapCountryRow(row: any, regions: Map<string, any>): CountryProfile {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    isoCode: row.iso_code,
    regionId: row.region_id ?? null,
    regionName: row.region_id ? regions.get(row.region_id)?.name : undefined,
    capital: row.capital ?? null,
    populationEstimate: row.population_estimate ?? null,
    gdpNominalEstimate: row.gdp_nominal_estimate ?? null,
    overview: row.overview,
    politicalSystem: row.political_system,
    economySummary: row.economy_summary,
    foreignRelations: row.foreign_relations,
    strategicPartnerships: row.strategic_partnerships,
    defencePolicy: row.defence_policy,
    majorDevelopments: Array.isArray(row.major_developments) ? row.major_developments : [],
    historicalContext: row.historical_context,
    indicators: row.indicators ?? {},
    status: row.status,
    isDemonstration: Boolean(row.is_demonstration),
    lastReviewedAt: row.last_reviewed_at ?? null,
    seoTitle: row.seo_title ?? null,
    seoDescription: row.seo_description ?? null,
  };
}

function mapEventRow(row: any, speakers: any[], regCounts: Map<string, number>, includePrivateLink: boolean): TddEvent {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    eventType: row.event_type,
    description: row.description,
    coverImageUrl: row.cover_image_url ?? null,
    startsAt: row.starts_at,
    endsAt: row.ends_at ?? null,
    timezone: row.timezone,
    format: row.format,
    venueDetails: row.venue_details ?? null,
    privateMeetingLink: includePrivateLink ? (row.private_meeting_link ?? null) : null,
    registrationLimit: row.registration_limit,
    registrationCount: regCounts.get(row.id) ?? 0,
    status: row.status,
    isDemonstration: Boolean(row.is_demonstration),
    speakers: speakers.map((s) => ({
      id: s.id,
      contributorId: s.contributor_id ?? null,
      speakerName: s.speaker_name,
      speakerRole: s.speaker_role,
      organisation: s.organisation ?? null,
    })),
    seoTitle: row.seo_title ?? null,
    seoDescription: row.seo_description ?? null,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

async function loadArticleLookups(db: SupabaseClient) {
  const [contribRes, catRes, areaRes] = await Promise.all([
    db.from("contributors").select("id, full_name, role_title, position_summary, photo_url, slug"),
    db.from("article_categories").select("id, slug, name"),
    db.from("research_areas").select("id, slug, name"),
  ]);
  return {
    contributors: new Map((contribRes.data ?? []).map((c) => [c.id, c])),
    categories: new Map((catRes.data ?? []).map((c) => [c.id, c])),
    areas: new Map((areaRes.data ?? []).map((a) => [a.id, a])),
  };
}

// ----------------------------------------------------------------------------
// Site Settings, Navigation & Pages
// ----------------------------------------------------------------------------
export async function sbGetSiteSettings(): Promise<SiteSettings> {
  const db = await getDbClient();
  const { data } = await db.from("site_settings").select("*").eq("setting_key", "global").single();
  if (!data) return createInitialSeedData().siteSettings;
  return {
    siteTitle: data.site_title,
    siteAbbreviation: data.site_abbreviation,
    tagline: data.tagline,
    heroStatement: data.hero_statement,
    institutionalSummary: data.institutional_summary,
    footerDescription: data.footer_description,
    contactEmail: data.contact_email,
    pressEmail: data.press_email,
    locationLabel: data.location_label,
    logoLightUrl: data.logo_light_url,
    logoDarkUrl: data.logo_dark_url,
    faviconUrl: data.favicon_url,
    socialLinkedin: data.social_linkedin,
    socialX: data.social_x,
    socialInstagram: data.social_instagram,
    socialYoutube: data.social_youtube,
    seoDefaultTitle: data.seo_default_title,
    seoDefaultDescription: data.seo_default_description,
    seoDefaultOgImage: data.seo_default_og_image,
    featuredArticleIds: data.featured_article_ids ?? [],
    maintenanceMode: Boolean(data.maintenance_mode),
    maintenanceMessage: data.maintenance_message ?? "",
    newsletterDoubleOptIn: Boolean(data.newsletter_double_opt_in),
    demoContentRemoved: Boolean(data.demo_content_removed),
    portalVisibility: (data.portal_visibility as SiteSettings["portalVisibility"]) ?? undefined,
  };
}

export async function sbUpdateSiteSettings(actor: UserProfile, updates: Partial<SiteSettings>): Promise<SiteSettings> {
  const db = await getDbClient();
  await db
    .from("site_settings")
    .update({
      site_title: updates.siteTitle,
      site_abbreviation: updates.siteAbbreviation,
      tagline: updates.tagline,
      hero_statement: updates.heroStatement,
      institutional_summary: updates.institutionalSummary,
      footer_description: updates.footerDescription,
      contact_email: updates.contactEmail,
      press_email: updates.pressEmail,
      social_linkedin: updates.socialLinkedin,
      social_x: updates.socialX,
      social_instagram: updates.socialInstagram,
      social_youtube: updates.socialYoutube,
      seo_default_title: updates.seoDefaultTitle,
      seo_default_description: updates.seoDefaultDescription,
      maintenance_mode: updates.maintenanceMode,
      maintenance_message: updates.maintenanceMessage,
      newsletter_double_opt_in: updates.newsletterDoubleOptIn,
      ...(updates.portalVisibility ? { portal_visibility: updates.portalVisibility } : {}),
    })
    .eq("setting_key", "global");
  await logAudit(db, actor, "settings.updated", "site_settings", "global", { fields: Object.keys(updates) });
  return sbGetSiteSettings();
}

export async function sbGetNavigationItems(location?: NavigationItem["location"]): Promise<NavigationItem[]> {
  const db = await getDbClient();
  let query = db.from("navigation_items").select("*").eq("is_visible", true).order("display_order", { ascending: true });
  if (location) query = query.eq("location", location);
  const { data } = await query;
  return (data ?? []).map((n) => ({
    id: n.id,
    label: n.label,
    href: n.href,
    location: n.location,
    displayOrder: n.display_order,
    isVisible: n.is_visible,
    openInNewTab: n.open_in_new_tab,
  }));
}

export async function sbGetAllNavigationItemsAdmin(): Promise<NavigationItem[]> {
  const db = await getDbClient();
  const { data } = await db.from("navigation_items").select("*").order("display_order", { ascending: true });
  return (data ?? []).map((n) => ({
    id: n.id,
    label: n.label,
    href: n.href,
    location: n.location,
    displayOrder: n.display_order,
    isVisible: n.is_visible,
    openInNewTab: n.open_in_new_tab,
  }));
}

export async function sbUpsertNavigationItem(
  actor: UserProfile,
  item: Omit<NavigationItem, "id"> & { id?: string }
): Promise<NavigationItem> {
  const db = await getDbClient();
  const id = item.id || crypto.randomUUID();
  const { data, error } = await db
    .from("navigation_items")
    .upsert({
      id,
      label: item.label,
      href: item.href,
      location: item.location,
      display_order: item.displayOrder,
      is_visible: item.isVisible,
      open_in_new_tab: item.openInNewTab,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Failed to save navigation item.");
  await logAudit(db, actor, "navigation.upsert", "navigation_items", id, { label: item.label, href: item.href });
  return {
    id: data.id,
    label: data.label,
    href: data.href,
    location: data.location,
    displayOrder: data.display_order,
    isVisible: data.is_visible,
    openInNewTab: data.open_in_new_tab,
  };
}

export async function sbDeleteNavigationItem(actor: UserProfile, id: string): Promise<void> {
  const db = await getDbClient();
  await db.from("navigation_items").delete().eq("id", id);
  await logAudit(db, actor, "navigation.delete", "navigation_items", id);
}

export async function sbGetWebsitePageBySlug(slug: string, includeUnpublished = false): Promise<WebsitePage | null> {
  const db = await getDbClient();
  let q = db.from("website_pages").select("*").eq("slug", slug);
  if (!includeUnpublished) q = q.eq("is_published", true);
  const { data } = await q.single();
  if (!data) return null;
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    subtitle: data.subtitle,
    contentMarkdown: data.content_markdown,
    pageType: data.page_type,
    isPublished: data.is_published,
    seoTitle: data.seo_title,
    seoDescription: data.seo_description,
    canonicalUrl: data.canonical_url,
    updatedAt: data.updated_at,
  };
}

export async function sbListWebsitePagesAdmin(): Promise<WebsitePage[]> {
  const db = await getDbClient();
  const { data } = await db.from("website_pages").select("*").order("title", { ascending: true });
  return (data ?? []).map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    subtitle: p.subtitle,
    contentMarkdown: p.content_markdown,
    pageType: p.page_type,
    isPublished: p.is_published,
    seoTitle: p.seo_title,
    seoDescription: p.seo_description,
    canonicalUrl: p.canonical_url,
    updatedAt: p.updated_at,
  }));
}

export async function sbUpsertWebsitePage(
  actor: UserProfile,
  page: Omit<WebsitePage, "id" | "updatedAt"> & { id?: string }
): Promise<WebsitePage> {
  const db = await getDbClient();
  const { data, error } = await db
    .from("website_pages")
    .upsert(
      {
        ...(page.id ? { id: page.id } : {}),
        slug: page.slug,
        title: page.title,
        subtitle: page.subtitle ?? null,
        content_markdown: page.contentMarkdown,
        page_type: page.pageType,
        is_published: page.isPublished,
        seo_title: page.seoTitle ?? null,
        seo_description: page.seoDescription ?? null,
        canonical_url: page.canonicalUrl ?? null,
        updated_by: actor.id,
      },
      { onConflict: "slug" }
    )
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Failed to save website page.");
  await logAudit(db, actor, "website_page.upsert", "website_pages", data.id, { slug: data.slug });
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    subtitle: data.subtitle,
    contentMarkdown: data.content_markdown,
    pageType: data.page_type,
    isPublished: data.is_published,
    seoTitle: data.seo_title,
    seoDescription: data.seo_description,
    canonicalUrl: data.canonical_url,
    updatedAt: data.updated_at,
  };
}

// ----------------------------------------------------------------------------
// Taxonomy
// ----------------------------------------------------------------------------
export async function sbListResearchAreas(): Promise<ResearchArea[]> {
  const db = await getDbClient();
  const { data } = await db
    .from("research_areas")
    .select("*")
    .eq("is_active", true)
    .is("deleted_at", null)
    .order("display_order", { ascending: true });
  return (data ?? []).map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    shortDescription: r.short_description,
    overview: r.overview,
    keyQuestions: Array.isArray(r.key_questions) ? r.key_questions : [],
    iconName: r.icon_name ?? "Compass",
    displayOrder: r.display_order,
    isFeatured: r.is_featured,
    isActive: r.is_active,
    seoTitle: r.seo_title ?? undefined,
    seoDescription: r.seo_description ?? undefined,
  }));
}

export async function sbGetResearchAreaBySlug(slug: string): Promise<ResearchArea | null> {
  const all = await sbListResearchAreas();
  return all.find((r) => r.slug === slug) ?? null;
}

export async function sbListArticleCategories(): Promise<ArticleCategory[]> {
  const db = await getDbClient();
  const { data } = await db
    .from("article_categories")
    .select("*")
    .eq("is_active", true)
    .order("display_order", { ascending: true });
  return (data ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description ?? undefined,
    researchAreaId: c.research_area_id ?? null,
    displayOrder: c.display_order,
    isActive: c.is_active,
  }));
}

export async function sbCreateArticleCategory(
  actor: UserProfile,
  input: { name: string; slug: string; description?: string }
): Promise<ArticleCategory> {
  const db = await getDbClient();
  const { data: existing } = await db.from("article_categories").select("id");
  const { data, error } = await db
    .from("article_categories")
    .insert({
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      display_order: (existing?.length ?? 0) + 1,
      is_active: true,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Failed to create category.");
  await logAudit(db, actor, "category.created", "article_categories", data.id, { slug: data.slug });
  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description ?? undefined,
    researchAreaId: data.research_area_id ?? null,
    displayOrder: data.display_order,
    isActive: data.is_active,
  };
}

export async function sbListArticleTags(): Promise<ArticleTag[]> {
  const db = await getDbClient();
  const { data } = await db.from("article_tags").select("*").order("name", { ascending: true });
  return (data ?? []).map((t) => ({ id: t.id, slug: t.slug, name: t.name, description: t.description ?? undefined }));
}

export async function sbCreateArticleTag(actor: UserProfile, input: { name: string; slug: string }): Promise<ArticleTag> {
  const db = await getDbClient();
  const { data, error } = await db.from("article_tags").insert({ name: input.name, slug: input.slug }).select("*").single();
  if (error || !data) throw new Error(error?.message || "Failed to create tag.");
  await logAudit(db, actor, "tag.created", "article_tags", data.id, { slug: data.slug });
  return { id: data.id, slug: data.slug, name: data.name, description: data.description ?? undefined };
}

// ----------------------------------------------------------------------------
// Articles & Editorial Workflow
// ----------------------------------------------------------------------------
export async function sbListPublishedArticles(options?: {
  categorySlug?: string;
  researchAreaSlug?: string;
  contributorSlug?: string;
  featuredOnly?: boolean;
  perspectivesOnly?: boolean;
  limit?: number;
  offset?: number;
}): Promise<{ items: Article[]; total: number }> {
  const db = await getDbClient();
  const { contributors, categories, areas } = await loadArticleLookups(db);

  let q = db
    .from("articles")
    .select("*")
    .eq("status", "published")
    .is("deleted_at", null)
    .order("published_at", { ascending: false, nullsFirst: false });

  if (options?.featuredOnly) q = q.eq("is_featured", true);
  if (options?.perspectivesOnly) q = q.eq("is_tdd_perspective", true);

  if (options?.categorySlug && options.categorySlug !== "all") {
    const cat = Array.from(categories.values()).find((c) => c.slug === options.categorySlug);
    if (!cat) return { items: [], total: 0 };
    q = q.eq("category_id", cat.id);
  }
  if (options?.researchAreaSlug) {
    const area = Array.from(areas.values()).find((a) => a.slug === options.researchAreaSlug);
    if (!area) return { items: [], total: 0 };
    q = q.eq("research_area_id", area.id);
  }
  if (options?.contributorSlug) {
    const contrib = Array.from(contributors.values()).find((c) => c.slug === options.contributorSlug);
    if (!contrib) return { items: [], total: 0 };
    q = q.eq("contributor_id", contrib.id);
  }

  const { data } = await q;
  const mapped = (data ?? []).map((row) => mapArticleRow(row, contributors, categories, areas));
  const total = mapped.length;
  const offset = options?.offset ?? 0;
  const limit = options?.limit ?? total;
  return { items: mapped.slice(offset, offset + limit), total };
}

export async function sbGetPublishedArticleBySlug(slug: string): Promise<Article | null> {
  const db = await getDbClient();
  const [{ data }, lookups] = await Promise.all([
    db.from("articles").select("*").eq("slug", slug).eq("status", "published").is("deleted_at", null).single(),
    loadArticleLookups(db),
  ]);
  if (!data) return null;
  return mapArticleRow(data, lookups.contributors, lookups.categories, lookups.areas);
}

export async function sbIncrementArticleView(articleId: string, topicSlug?: string): Promise<void> {
  const db = await getDbClient();
  await db.rpc("increment_article_view", { p_article_id: articleId, p_topic_slug: topicSlug ?? null });
}

export async function sbListArticlesForStaff(user: UserProfile): Promise<Article[]> {
  const db = await getDbClient();
  const [{ data }, lookups] = await Promise.all([
    db.from("articles").select("*").is("deleted_at", null).order("updated_at", { ascending: false }),
    loadArticleLookups(db),
  ]);
  let items = (data ?? []).map((row) => mapArticleRow(row, lookups.contributors, lookups.categories, lookups.areas));
  if (user.roleSlug === "researcher") {
    items = items.filter((a) => a.createdBy === user.id);
  }
  return items;
}

export async function sbGetArticleByIdForStaff(user: UserProfile, id: string): Promise<Article | null> {
  const db = await getDbClient();
  const [{ data }, lookups] = await Promise.all([
    db.from("articles").select("*").eq("id", id).is("deleted_at", null).single(),
    loadArticleLookups(db),
  ]);
  if (!data) return null;
  if (user.roleSlug === "researcher" && data.created_by !== user.id) return null;
  return mapArticleRow(data, lookups.contributors, lookups.categories, lookups.areas);
}

export async function sbUpsertArticle(
  actor: UserProfile,
  input: Partial<Article> & {
    id?: string;
    title: string;
    slug: string;
    abstract: string;
    bodyMarkdown: string;
    status?: ArticleStatus;
    changeSummary?: string;
  }
): Promise<{ success: true; article: Article } | { success: false; error: string; status: number }> {
  const db = await getDbClient();
  const existing = input.id ? (await db.from("articles").select("*").eq("id", input.id).single()).data : null;

  const targetStatus: ArticleStatus = input.status ?? (existing?.status as ArticleStatus) ?? "draft";
  const fromStatus: ArticleStatus = (existing?.status as ArticleStatus) ?? "draft";

  if (existing && actor.roleSlug === "researcher" && existing.created_by !== actor.id) {
    return { success: false, error: "Authors can only edit their own submissions.", status: 403 };
  }

  const transition = canTransitionArticleStatus(actor.roleSlug, fromStatus, targetStatus);
  if (!transition.allowed) {
    return { success: false, error: transition.reason || "Workflow transition denied.", status: 403 };
  }

  const { data: slugConflict } = await db.from("articles").select("id").eq("slug", input.slug).maybeSingle();
  if (slugConflict && slugConflict.id !== existing?.id) {
    return { success: false, error: "An article with this URL slug already exists.", status: 409 };
  }

  const now = new Date().toISOString();
  const id = existing?.id || crypto.randomUUID();
  const readingTime = input.readingTimeMinutes || estimateReadingTimeMinutes(input.bodyMarkdown);
  const publishedAt = targetStatus === "published" ? existing?.published_at || now : existing?.published_at || null;

  const { data: saved, error } = await db
    .from("articles")
    .upsert({
      id,
      slug: input.slug,
      title: input.title,
      subtitle: input.subtitle ?? null,
      abstract: input.abstract,
      body_markdown: input.bodyMarkdown,
      cover_image_url: input.coverImageUrl ?? existing?.cover_image_url ?? "/covers/cover-maritime.svg",
      cover_image_alt: input.coverImageAlt ?? null,
      cover_image_caption: input.coverImageCaption ?? null,
      cover_image_credit: input.coverImageCredit ?? null,
      contributor_id: input.contributorId ?? existing?.contributor_id ?? null,
      category_id: input.categoryId ?? existing?.category_id ?? null,
      research_area_id: input.researchAreaId ?? existing?.research_area_id ?? null,
      status: targetStatus,
      article_type: input.articleType ?? existing?.article_type ?? "analysis",
      is_featured: input.isFeatured ?? existing?.is_featured ?? false,
      is_tdd_perspective: input.isTddPerspective ?? existing?.is_tdd_perspective ?? false,
      reading_time_minutes: readingTime,
      footnotes: input.footnotes ?? existing?.footnotes ?? [],
      citations: input.citations ?? existing?.citations ?? [],
      bibliography: input.bibliography ?? existing?.bibliography ?? [],
      published_at: publishedAt,
      scheduled_for: input.scheduledFor ?? existing?.scheduled_for ?? null,
      seo_title: input.seoTitle ?? null,
      seo_description: input.seoDescription ?? null,
      seo_keywords: input.seoKeywords ?? [],
      canonical_url: input.canonicalUrl ?? null,
      is_indexable: input.isIndexable ?? true,
      created_by: existing?.created_by ?? actor.id,
      updated_by: actor.id,
    })
    .select("*")
    .single();

  if (error || !saved) {
    return { success: false, error: error?.message || "Unable to save article.", status: 400 };
  }

  const { data: priorVersions } = await db
    .from("article_versions")
    .select("version_number")
    .eq("article_id", id)
    .order("version_number", { ascending: false })
    .limit(1);
  const nextVersionNum = ((priorVersions?.[0]?.version_number as number | undefined) ?? 0) + 1;

  await db.from("article_versions").insert({
    article_id: id,
    version_number: nextVersionNum,
    title: saved.title,
    subtitle: saved.subtitle,
    abstract: saved.abstract,
    body_markdown: saved.body_markdown,
    status: saved.status,
    change_summary: input.changeSummary || (existing ? "Updated article" : "Created draft"),
    created_by: actor.id,
  });

  if (fromStatus !== targetStatus || !existing) {
    const decision =
      targetStatus === "submitted_for_review"
        ? "submitted"
        : targetStatus === "under_editorial_review"
        ? "in_review"
        : targetStatus === "revision_required"
        ? "revision_requested"
        : targetStatus;
    await db.from("editorial_reviews").insert({
      article_id: id,
      reviewer_id: actor.id,
      from_status: fromStatus,
      to_status: targetStatus,
      decision,
      notes: input.changeSummary || `Status set to ${targetStatus}.`,
    });
  }

  await logAudit(db, actor, existing ? "article.updated" : "article.created", "articles", id, {
    slug: saved.slug,
    status: saved.status,
  });

  const lookups = await loadArticleLookups(db);
  return { success: true, article: mapArticleRow(saved, lookups.contributors, lookups.categories, lookups.areas) };
}

export async function sbTransitionArticleWorkflow(
  actor: UserProfile,
  articleId: string,
  toStatus: ArticleStatus,
  notes: string,
  scheduledFor?: string | null
): Promise<{ success: true; article: Article } | { success: false; error: string; status: number }> {
  const db = await getDbClient();
  const { data: existing } = await db.from("articles").select("*").eq("id", articleId).single();
  if (!existing) return { success: false, error: "Article not found.", status: 404 };

  if (actor.roleSlug === "researcher" && existing.created_by !== actor.id) {
    return { success: false, error: "Researchers may only submit their own articles.", status: 403 };
  }

  const check = canTransitionArticleStatus(actor.roleSlug, existing.status as ArticleStatus, toStatus);
  if (!check.allowed) {
    return { success: false, error: check.reason || "Workflow transition denied.", status: 403 };
  }

  const fromStatus = existing.status as ArticleStatus;
  const { data: updated, error } = await db
    .from("articles")
    .update({
      status: toStatus,
      published_at: toStatus === "published" && !existing.published_at ? new Date().toISOString() : existing.published_at,
      scheduled_for: toStatus === "scheduled" && scheduledFor ? scheduledFor : existing.scheduled_for,
      updated_by: actor.id,
    })
    .eq("id", articleId)
    .select("*")
    .single();

  if (error || !updated) {
    return { success: false, error: error?.message || "Workflow transition failed.", status: 400 };
  }

  const decision =
    toStatus === "submitted_for_review"
      ? "submitted"
      : toStatus === "under_editorial_review"
      ? "in_review"
      : toStatus === "revision_required"
      ? "revision_requested"
      : toStatus;

  await db.from("editorial_reviews").insert({
    article_id: articleId,
    reviewer_id: actor.id,
    from_status: fromStatus,
    to_status: toStatus,
    decision,
    notes,
  });

  await logAudit(db, actor, "article.workflow_transition", "articles", articleId, { fromStatus, toStatus, notes });

  const lookups = await loadArticleLookups(db);
  return { success: true, article: mapArticleRow(updated, lookups.contributors, lookups.categories, lookups.areas) };
}

export async function sbListEditorialReviews(articleId?: string): Promise<EditorialReview[]> {
  const db = await getDbClient();
  let q = db.from("editorial_reviews").select("*").order("created_at", { ascending: false });
  if (articleId) q = q.eq("article_id", articleId);
  const [{ data }, { data: articles }, { data: profiles }] = await Promise.all([
    q,
    db.from("articles").select("id, title"),
    db.from("profiles").select("id, full_name"),
  ]);
  const artMap = new Map((articles ?? []).map((a) => [a.id, a.title]));
  const profMap = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));
  return (data ?? []).map((r) => ({
    id: r.id,
    articleId: r.article_id,
    articleTitle: artMap.get(r.article_id),
    reviewerId: r.reviewer_id ?? null,
    reviewerName: r.reviewer_id ? profMap.get(r.reviewer_id) ?? null : null,
    fromStatus: r.from_status as ArticleStatus,
    toStatus: r.to_status as ArticleStatus,
    decision: r.decision,
    notes: r.notes,
    createdAt: r.created_at,
  }));
}

export async function sbListArticleVersions(articleId: string): Promise<ArticleVersion[]> {
  const db = await getDbClient();
  const { data } = await db
    .from("article_versions")
    .select("*")
    .eq("article_id", articleId)
    .order("version_number", { ascending: false });
  return (data ?? []).map((v) => ({
    id: v.id,
    articleId: v.article_id,
    versionNumber: v.version_number,
    title: v.title,
    subtitle: v.subtitle,
    abstract: v.abstract,
    bodyMarkdown: v.body_markdown,
    status: v.status as ArticleStatus,
    changeSummary: v.change_summary,
    createdBy: v.created_by,
    createdAt: v.created_at,
  }));
}

export async function sbListSavedArticleIds(profileId: string): Promise<string[]> {
  const db = await getDbClient();
  const { data } = await db.from("saved_articles").select("article_id").eq("profile_id", profileId);
  return (data ?? []).map((s) => s.article_id);
}

export async function sbToggleSavedArticle(profileId: string, articleId: string): Promise<{ saved: boolean }> {
  const db = await getDbClient();
  const { data: existing } = await db
    .from("saved_articles")
    .select("id")
    .eq("profile_id", profileId)
    .eq("article_id", articleId)
    .maybeSingle();

  if (existing) {
    await db.from("saved_articles").delete().eq("id", existing.id);
    return { saved: false };
  }
  await db.from("saved_articles").insert({ profile_id: profileId, article_id: articleId });
  return { saved: true };
}

// ----------------------------------------------------------------------------
// Publications Library
// ----------------------------------------------------------------------------
export async function sbListPublicationCategories(): Promise<PublicationCategory[]> {
  const db = await getDbClient();
  const { data } = await db.from("publication_categories").select("*").order("display_order", { ascending: true });
  return (data ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description ?? undefined,
    displayOrder: c.display_order,
  }));
}

async function loadPubLookups(db: SupabaseClient) {
  const [catRes, areaRes] = await Promise.all([
    db.from("publication_categories").select("id, slug, name"),
    db.from("research_areas").select("id, slug, name"),
  ]);
  return {
    categories: new Map((catRes.data ?? []).map((c) => [c.id, c])),
    areas: new Map((areaRes.data ?? []).map((a) => [a.id, a])),
  };
}

export async function sbListPublicPublications(filters?: {
  categorySlug?: string;
  year?: number;
  author?: string;
  subjectSlug?: string;
}): Promise<Publication[]> {
  const db = await getDbClient();
  const [pubRes, lookups] = await Promise.all([
    db
      .from("publications")
      .select("*")
      .eq("status", "published")
      .eq("is_public", true)
      .is("deleted_at", null)
      .order("published_at", { ascending: false }),
    loadPubLookups(db),
  ]);

  let items = (pubRes.data ?? []).map((row) => mapPublicationRow(row, lookups.categories, lookups.areas));
  if (filters?.categorySlug && filters.categorySlug !== "all") {
    items = items.filter((p) => p.categorySlug === filters.categorySlug);
  }
  if (filters?.year) items = items.filter((p) => p.publicationYear === filters.year);
  if (filters?.author) {
    const q = filters.author.toLowerCase();
    items = items.filter((p) => p.authorName.toLowerCase().includes(q));
  }
  if (filters?.subjectSlug) {
    const area = Array.from(lookups.areas.values()).find((a) => a.slug === filters.subjectSlug);
    items = area ? items.filter((p) => p.researchAreaId === area.id) : [];
  }
  return items;
}

export async function sbGetPublicationBySlug(slug: string, includeRestricted = false): Promise<Publication | null> {
  const db = await getDbClient();
  let q = db.from("publications").select("*").eq("slug", slug).is("deleted_at", null);
  if (!includeRestricted) q = q.eq("status", "published").eq("is_public", true);
  const [{ data }, lookups] = await Promise.all([q.single(), loadPubLookups(db)]);
  return data ? mapPublicationRow(data, lookups.categories, lookups.areas) : null;
}

export async function sbGetPublicationById(id: string): Promise<Publication | null> {
  const db = await getDbClient();
  const [{ data }, lookups] = await Promise.all([
    db.from("publications").select("*").eq("id", id).is("deleted_at", null).single(),
    loadPubLookups(db),
  ]);
  return data ? mapPublicationRow(data, lookups.categories, lookups.areas) : null;
}

export async function sbListAllPublicationsAdmin(): Promise<Publication[]> {
  const db = await getDbClient();
  const [{ data }, lookups] = await Promise.all([
    db.from("publications").select("*").is("deleted_at", null).order("created_at", { ascending: false }),
    loadPubLookups(db),
  ]);
  return (data ?? []).map((row) => mapPublicationRow(row, lookups.categories, lookups.areas));
}

export async function sbUpsertPublication(
  actor: UserProfile,
  input: Omit<Publication, "id" | "createdAt" | "updatedAt" | "downloadCount"> & { id?: string }
): Promise<Publication> {
  const db = await getDbClient();
  const id = input.id || crypto.randomUUID();
  const citations = buildCitations({
    authorName: input.authorName,
    title: input.title,
    year: input.publicationYear,
    doi: input.doi,
  });

  const { data, error } = await db
    .from("publications")
    .upsert({
      id,
      slug: input.slug,
      title: input.title,
      subtitle: input.subtitle ?? null,
      abstract: input.abstract,
      category_id: input.categoryId ?? null,
      research_area_id: input.researchAreaId ?? null,
      author_name: input.authorName,
      contributor_id: input.contributorId ?? null,
      co_authors: input.coAuthors ?? [],
      cover_image_url: input.coverImageUrl ?? null,
      pdf_storage_path: input.pdfStoragePath ?? null,
      pdf_url: input.pdfUrl || `/api/publications/${id}/download`,
      file_size_bytes: input.fileSizeBytes ?? null,
      page_count: input.pageCount ?? null,
      publication_year: input.publicationYear,
      published_at: input.status === "published" ? new Date().toISOString() : null,
      doi: input.doi ?? null,
      keywords: input.keywords ?? [],
      citation_apa: input.citationApa || citations.apa,
      citation_chicago: input.citationChicago || citations.chicago,
      citation_mla: input.citationMla || citations.mla,
      is_public: input.isPublic,
      is_featured: input.isFeatured,
      status: input.status,
      seo_title: input.seoTitle ?? null,
      seo_description: input.seoDescription ?? null,
      created_by: actor.id,
    })
    .select("*")
    .single();

  if (error || !data) throw new Error(error?.message || "Unable to save publication.");
  await logAudit(db, actor, input.id ? "publication.updated" : "publication.created", "publications", id, {
    slug: data.slug,
    isPublic: data.is_public,
  });
  const lookups = await loadPubLookups(db);
  return mapPublicationRow(data, lookups.categories, lookups.areas);
}

export async function sbRecordPublicationDownload(publicationId: string): Promise<void> {
  const db = await getDbClient();
  await db.rpc("increment_publication_download", { p_pub_id: publicationId });
}

// ----------------------------------------------------------------------------
// Contributors
// ----------------------------------------------------------------------------
export async function sbListContributors(includeInactive = false): Promise<Contributor[]> {
  const db = await getDbClient();
  let q = db.from("contributors").select("*").is("deleted_at", null).order("display_order", { ascending: true });
  if (!includeInactive) q = q.eq("is_active", true);
  const { data } = await q;
  return (data ?? []).map(mapContributorRow);
}

export async function sbGetContributorBySlug(slug: string): Promise<Contributor | null> {
  const db = await getDbClient();
  const { data } = await db
    .from("contributors")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .is("deleted_at", null)
    .single();
  return data ? mapContributorRow(data) : null;
}

export async function sbUpsertContributor(
  actor: UserProfile,
  input: Omit<Contributor, "id" | "displayOrder"> & { id?: string; displayOrder?: number }
): Promise<Contributor> {
  const db = await getDbClient();
  const id = input.id || crypto.randomUUID();
  const { data, error } = await db
    .from("contributors")
    .upsert({
      id,
      slug: input.slug,
      full_name: input.fullName,
      role_title: input.roleTitle,
      position_summary: input.positionSummary,
      biography: input.biography,
      photo_url: input.photoUrl ?? null,
      academic_qualifications: input.academicQualifications ?? null,
      professional_experience: input.professionalExperience ?? null,
      research_interests: input.researchInterests ?? [],
      linkedin_url: input.linkedinUrl ?? null,
      website_url: input.websiteUrl ?? null,
      email: input.email ?? null,
      is_demonstration: input.isDemonstration,
      is_active: input.isActive,
      is_featured: input.isFeatured,
      display_order: input.displayOrder ?? 10,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Unable to save contributor.");
  await logAudit(db, actor, input.id ? "contributor.updated" : "contributor.created", "contributors", id, {
    slug: data.slug,
    isActive: data.is_active,
  });
  return mapContributorRow(data);
}

// ----------------------------------------------------------------------------
// Regions, Country Profiles, Intelligence Desk, Datasets, Timelines
// ----------------------------------------------------------------------------
export async function sbListRegions(): Promise<Region[]> {
  const db = await getDbClient();
  const { data } = await db.from("regions").select("*").order("display_order", { ascending: true });
  return (data ?? []).map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    summary: r.summary,
    strategicSignificance: r.strategic_significance ?? undefined,
    keyDynamics: Array.isArray(r.key_dynamics) ? r.key_dynamics : [],
    displayOrder: r.display_order,
  }));
}

export async function sbGetRegionBySlug(slug: string): Promise<Region | null> {
  const regions = await sbListRegions();
  return regions.find((r) => r.slug === slug) ?? null;
}

export async function sbListCountryProfiles(includeDrafts = false): Promise<CountryProfile[]> {
  const db = await getDbClient();
  let q = db.from("country_profiles").select("*").is("deleted_at", null).order("name", { ascending: true });
  if (!includeDrafts) q = q.eq("status", "published");
  const [{ data }, { data: regionsData }] = await Promise.all([q, db.from("regions").select("id, name")]);
  const regions = new Map((regionsData ?? []).map((r) => [r.id, r]));
  return (data ?? []).map((c) => mapCountryRow(c, regions));
}

export async function sbGetCountryProfileBySlug(slug: string): Promise<CountryProfile | null> {
  const db = await getDbClient();
  const [{ data }, { data: regionsData }] = await Promise.all([
    db.from("country_profiles").select("*").eq("slug", slug).eq("status", "published").is("deleted_at", null).single(),
    db.from("regions").select("id, name"),
  ]);
  if (!data) return null;
  const regions = new Map((regionsData ?? []).map((r) => [r.id, r]));
  return mapCountryRow(data, regions);
}

export async function sbUpsertCountryProfile(
  actor: UserProfile,
  input: Omit<CountryProfile, "id"> & { id?: string }
): Promise<CountryProfile> {
  const db = await getDbClient();
  const id = input.id || crypto.randomUUID();
  const { data, error } = await db
    .from("country_profiles")
    .upsert({
      id,
      slug: input.slug,
      name: input.name,
      iso_code: input.isoCode,
      region_id: input.regionId ?? null,
      capital: input.capital ?? null,
      population_estimate: input.populationEstimate ?? null,
      gdp_nominal_estimate: input.gdpNominalEstimate ?? null,
      overview: input.overview,
      political_system: input.politicalSystem,
      economy_summary: input.economySummary,
      foreign_relations: input.foreignRelations,
      strategic_partnerships: input.strategicPartnerships,
      defence_policy: input.defencePolicy,
      major_developments: input.majorDevelopments ?? [],
      historical_context: input.historicalContext,
      indicators: input.indicators ?? {},
      status: input.status,
      is_demonstration: input.isDemonstration,
      last_reviewed_at: new Date().toISOString(),
      seo_title: input.seoTitle ?? null,
      seo_description: input.seoDescription ?? null,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Unable to save country profile.");
  await logAudit(db, actor, "country_profile.upsert", "country_profiles", id, { slug: data.slug });
  const { data: regionsData } = await db.from("regions").select("id, name");
  return mapCountryRow(data, new Map((regionsData ?? []).map((r) => [r.id, r])));
}

export async function sbListIntelligenceEntries(options?: {
  entryType?: IntelligenceEntry["entryType"];
  regionId?: string;
  includeDrafts?: boolean;
}): Promise<IntelligenceEntry[]> {
  const db = await getDbClient();
  let q = db.from("intelligence_entries").select("*").is("deleted_at", null).order("occurred_at", { ascending: false });
  if (!options?.includeDrafts) q = q.eq("status", "published");
  if (options?.entryType) q = q.eq("entry_type", options.entryType);
  if (options?.regionId) q = q.eq("region_id", options.regionId);
  const [{ data }, { data: sourcesData }] = await Promise.all([q, db.from("intelligence_sources").select("*")]);
  const sourcesByEntry = new Map<string, IntelligenceEntry["sources"]>();
  for (const s of sourcesData ?? []) {
    const arr = sourcesByEntry.get(s.intelligence_entry_id) ?? [];
    arr.push({
      id: s.id,
      sourceName: s.source_name,
      sourceType: s.source_type,
      sourceUrl: s.source_url,
      publicationDate: s.publication_date,
      reliabilityNote: s.reliability_note,
    });
    sourcesByEntry.set(s.intelligence_entry_id, arr);
  }
  return (data ?? []).map((e) => ({
    id: e.id,
    slug: e.slug,
    headline: e.headline,
    entryType: e.entry_type,
    countryOrRegion: e.country_or_region,
    regionId: e.region_id ?? null,
    countryId: e.country_id ?? null,
    subject: e.subject,
    occurredAt: e.occurred_at,
    verificationStatus: e.verification_status,
    confidenceAssessment: e.confidence_assessment,
    analyticalContext: e.analytical_context,
    verificationMethodology: e.verification_methodology ?? null,
    geolocationNote: e.geolocation_note ?? null,
    sources: sourcesByEntry.get(e.id) ?? [],
    status: e.status,
    createdAt: e.created_at,
  }));
}

export async function sbUpsertIntelligenceEntry(
  actor: UserProfile,
  input: Omit<IntelligenceEntry, "id" | "createdAt"> & { id?: string }
): Promise<IntelligenceEntry> {
  const db = await getDbClient();
  const id = input.id || crypto.randomUUID();
  const { data, error } = await db
    .from("intelligence_entries")
    .upsert({
      id,
      slug: input.slug,
      headline: input.headline,
      entry_type: input.entryType,
      country_or_region: input.countryOrRegion,
      region_id: input.regionId ?? null,
      country_id: input.countryId ?? null,
      subject: input.subject,
      occurred_at: input.occurredAt,
      verification_status: input.verificationStatus,
      confidence_assessment: input.confidenceAssessment,
      analytical_context: input.analyticalContext,
      verification_methodology: input.verificationMethodology ?? null,
      geolocation_note: input.geolocationNote ?? null,
      status: input.status,
      created_by: actor.id,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Unable to save intelligence entry.");

  if (input.sources?.length) {
    await db.from("intelligence_sources").delete().eq("intelligence_entry_id", id);
    await db.from("intelligence_sources").insert(
      input.sources.map((s) => ({
        intelligence_entry_id: id,
        source_name: s.sourceName,
        source_type: s.sourceType,
        source_url: s.sourceUrl ?? null,
        publication_date: s.publicationDate ?? null,
        reliability_note: s.reliabilityNote ?? null,
      }))
    );
  }

  await logAudit(db, actor, "intelligence.upsert", "intelligence_entries", id, { slug: data.slug });
  return {
    id: data.id,
    slug: data.slug,
    headline: data.headline,
    entryType: data.entry_type,
    countryOrRegion: data.country_or_region,
    regionId: data.region_id ?? null,
    countryId: data.country_id ?? null,
    subject: data.subject,
    occurredAt: data.occurred_at,
    verificationStatus: data.verification_status,
    confidenceAssessment: data.confidence_assessment,
    analyticalContext: data.analytical_context,
    verificationMethodology: data.verification_methodology ?? null,
    geolocationNote: data.geolocation_note ?? null,
    sources: input.sources ?? [],
    status: data.status,
    createdAt: data.created_at,
  };
}

export async function sbListDatasets(includeDrafts = false): Promise<Dataset[]> {
  const db = await getDbClient();
  let q = db.from("datasets").select("*").order("created_at", { ascending: false });
  if (!includeDrafts) q = q.eq("status", "published");
  const [{ data }, { data: sourcesData }] = await Promise.all([q, db.from("dataset_sources").select("*")]);
  const srcByDs = new Map<string, Dataset["sources"]>();
  for (const s of sourcesData ?? []) {
    const arr = srcByDs.get(s.dataset_id) ?? [];
    arr.push({
      id: s.id,
      sourceTitle: s.source_title,
      publisher: s.publisher,
      sourceUrl: s.source_url,
      accessedDate: s.accessed_date,
    });
    srcByDs.set(s.dataset_id, arr);
  }
  return (data ?? []).map((d) => ({
    id: d.id,
    slug: d.slug,
    title: d.title,
    category: d.category,
    description: d.description,
    methodology: d.methodology,
    limitations: d.limitations,
    coveragePeriod: d.coverage_period,
    lastUpdatedLabel: d.last_updated_label,
    chartType: d.chart_type,
    seriesData: d.series_data,
    tabularData: Array.isArray(d.tabular_data) ? d.tabular_data : [],
    sources: srcByDs.get(d.id) ?? [],
    status: d.status,
  }));
}

export async function sbUpsertDataset(actor: UserProfile, input: Omit<Dataset, "id"> & { id?: string }): Promise<Dataset> {
  const db = await getDbClient();
  const id = input.id || crypto.randomUUID();
  const { data, error } = await db
    .from("datasets")
    .upsert({
      id,
      slug: input.slug,
      title: input.title,
      category: input.category,
      description: input.description,
      methodology: input.methodology,
      limitations: input.limitations,
      coverage_period: input.coveragePeriod,
      last_updated_label: input.lastUpdatedLabel,
      chart_type: input.chartType,
      series_data: input.seriesData,
      tabular_data: input.tabularData,
      status: input.status,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Unable to save dataset.");
  await logAudit(db, actor, "dataset.upsert", "datasets", id, { slug: data.slug });
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    category: data.category,
    description: data.description,
    methodology: data.methodology,
    limitations: data.limitations,
    coveragePeriod: data.coverage_period,
    lastUpdatedLabel: data.last_updated_label,
    chartType: data.chart_type,
    seriesData: data.series_data,
    tabularData: Array.isArray(data.tabular_data) ? data.tabular_data : [],
    sources: input.sources ?? [],
    status: data.status,
  };
}

export async function sbListTimelines(): Promise<Timeline[]> {
  const db = await getDbClient();
  const [{ data }, { data: eventsData }] = await Promise.all([
    db.from("timelines").select("*").eq("status", "published"),
    db.from("timeline_events").select("*").order("sort_date", { ascending: true }),
  ]);
  const eventsByTl = new Map<string, Timeline["events"]>();
  for (const ev of eventsData ?? []) {
    const arr = eventsByTl.get(ev.timeline_id) ?? [];
    arr.push({
      id: ev.id,
      eventDateLabel: ev.event_date_label,
      sortDate: ev.sort_date,
      title: ev.title,
      summary: ev.summary,
      sourceCitation: ev.source_citation,
    });
    eventsByTl.set(ev.timeline_id, arr);
  }
  return (data ?? []).map((t) => ({
    id: t.id,
    slug: t.slug,
    title: t.title,
    description: t.description,
    regionId: t.region_id ?? null,
    events: eventsByTl.get(t.id) ?? [],
    status: t.status,
  }));
}

// ----------------------------------------------------------------------------
// Events & Registrations
// ----------------------------------------------------------------------------
export async function sbListEvents(includeDrafts = false): Promise<TddEvent[]> {
  const db = await getDbClient();
  let q = db.from("events").select("*").is("deleted_at", null).order("starts_at", { ascending: true });
  if (!includeDrafts) q = q.neq("status", "draft");
  const [{ data }, { data: speakersData }, regsData] = await Promise.all([
    q,
    db.from("event_speakers").select("*").order("display_order", { ascending: true }),
    includeDrafts ? db.from("event_registrations").select("event_id, approval_status") : Promise.resolve({ data: [] }),
  ]);
  const speakersByEv = new Map<string, typeof speakersData>();
  for (const s of speakersData ?? []) {
    const arr = speakersByEv.get(s.event_id) ?? [];
    arr.push(s);
    speakersByEv.set(s.event_id, arr);
  }
  const regCounts = new Map<string, number>();
  for (const r of regsData.data ?? []) {
    if (r.approval_status !== "cancelled" && r.approval_status !== "declined") {
      regCounts.set(r.event_id, (regCounts.get(r.event_id) ?? 0) + 1);
    }
  }
  return (data ?? []).map((ev) => mapEventRow(ev, speakersByEv.get(ev.id) ?? [], regCounts, includeDrafts));
}

export async function sbGetEventBySlug(slug: string, includePrivateLink = false): Promise<TddEvent | null> {
  const db = await getDbClient();
  const { data } = await db.from("events").select("*").eq("slug", slug).neq("status", "draft").is("deleted_at", null).single();
  if (!data) return null;
  const { data: speakers } = await db
    .from("event_speakers")
    .select("*")
    .eq("event_id", data.id)
    .order("display_order", { ascending: true });
  return mapEventRow(data, speakers ?? [], new Map(), includePrivateLink);
}

export async function sbUpsertEvent(actor: UserProfile, input: Omit<TddEvent, "id"> & { id?: string }): Promise<TddEvent> {
  const db = await getDbClient();
  const id = input.id || crypto.randomUUID();
  const { data, error } = await db
    .from("events")
    .upsert({
      id,
      slug: input.slug,
      title: input.title,
      event_type: input.eventType,
      description: input.description,
      cover_image_url: input.coverImageUrl ?? null,
      starts_at: input.startsAt,
      ends_at: input.endsAt ?? null,
      timezone: input.timezone,
      format: input.format,
      venue_details: input.venueDetails ?? null,
      private_meeting_link: input.privateMeetingLink ?? null,
      registration_limit: input.registrationLimit,
      status: input.status,
      is_demonstration: input.isDemonstration,
      seo_title: input.seoTitle ?? null,
      seo_description: input.seoDescription ?? null,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Unable to save event.");
  await logAudit(db, actor, input.id ? "event.updated" : "event.created", "events", id, {
    slug: data.slug,
    status: data.status,
  });
  return mapEventRow(data, [], new Map(), true);
}

export async function sbRegisterForEvent(input: {
  eventId: string;
  fullName: string;
  email: string;
  organisation?: string;
  roleTitle?: string;
  notes?: string;
}): Promise<{ success: true; registration: EventRegistration; event: TddEvent } | { success: false; error: string; status: number }> {
  const db = await getDbClient();
  const { data, error } = await db.rpc("register_for_event_public", {
    p_event_id: input.eventId,
    p_full_name: input.fullName.trim(),
    p_email: input.email.trim().toLowerCase(),
    p_organisation: input.organisation ?? null,
    p_role_title: input.roleTitle ?? null,
    p_notes: input.notes ?? null,
  });
  if (error) return { success: false, error: error.message, status: 400 };
  const res = data as { status: string; registration_id?: string; approval_status?: EventRegistration["approvalStatus"]; event_title?: string };
  if (res.status === "not_found") return { success: false, error: "Event not found.", status: 404 };
  if (res.status === "closed") return { success: false, error: "Registration is not open for this event.", status: 400 };
  if (res.status === "full") return { success: false, error: "This event has reached its registration limit.", status: 400 };
  if (res.status === "duplicate") {
    return { success: false, error: "This email address is already registered for the event.", status: 409 };
  }

  const events = await sbListEvents(false);
  const event = events.find((e) => e.id === input.eventId) ?? {
    id: input.eventId,
    slug: "",
    title: res.event_title ?? "Event",
    eventType: "Webinar",
    description: "",
    startsAt: new Date().toISOString(),
    timezone: "UTC",
    format: "Online",
    registrationLimit: 150,
    status: "upcoming",
    isDemonstration: false,
    speakers: [],
  };

  return {
    success: true,
    registration: {
      id: res.registration_id!,
      eventId: input.eventId,
      eventTitle: res.event_title,
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      organisation: input.organisation || null,
      roleTitle: input.roleTitle || null,
      notes: input.notes || null,
      approvalStatus: res.approval_status ?? "pending",
      registeredAt: new Date().toISOString(),
    },
    event,
  };
}

export async function sbListEventRegistrationsAdmin(eventId?: string): Promise<EventRegistration[]> {
  const db = await getDbClient();
  let q = db.from("event_registrations").select("*").order("registered_at", { ascending: false });
  if (eventId) q = q.eq("event_id", eventId);
  const [{ data }, { data: events }] = await Promise.all([q, db.from("events").select("id, title")]);
  const evMap = new Map((events ?? []).map((e) => [e.id, e.title]));
  return (data ?? []).map((r) => ({
    id: r.id,
    eventId: r.event_id,
    eventTitle: evMap.get(r.event_id) ?? "Event",
    fullName: r.full_name,
    email: r.email,
    organisation: r.organisation,
    roleTitle: r.role_title,
    notes: r.notes,
    approvalStatus: r.approval_status,
    registeredAt: r.registered_at,
  }));
}

export async function sbUpdateRegistrationApproval(
  actor: UserProfile,
  registrationId: string,
  approvalStatus: EventRegistration["approvalStatus"]
): Promise<{ registration: EventRegistration; privateMeetingLink?: string | null } | null> {
  const db = await getDbClient();
  const { data: reg } = await db
    .from("event_registrations")
    .update({ approval_status: approvalStatus })
    .eq("id", registrationId)
    .select("*")
    .single();
  if (!reg) return null;
  const { data: ev } = await db.from("events").select("title, private_meeting_link").eq("id", reg.event_id).single();
  await logAudit(db, actor, "event_registration.status_updated", "event_registrations", registrationId, { approvalStatus });
  return {
    registration: {
      id: reg.id,
      eventId: reg.event_id,
      eventTitle: ev?.title,
      fullName: reg.full_name,
      email: reg.email,
      organisation: reg.organisation,
      roleTitle: reg.role_title,
      notes: reg.notes,
      approvalStatus: reg.approval_status,
      registeredAt: reg.registered_at,
    },
    privateMeetingLink: approvalStatus === "approved" ? ev?.private_meeting_link : null,
  };
}

// ----------------------------------------------------------------------------
// Newsletter Subscribers & Campaigns
// ----------------------------------------------------------------------------
export async function sbSubscribeToNewsletter(input: {
  email: string;
  fullName?: string;
  researchInterests?: string[];
  consentGiven: boolean;
}): Promise<
  | { status: "created" | "reactivated"; subscriber: NewsletterSubscriber }
  | { status: "duplicate"; message: string }
> {
  const db = await getDbClient();
  const settings = await sbGetSiteSettings();
  const { data, error } = await db.rpc("subscribe_newsletter_public", {
    p_email: input.email.trim().toLowerCase(),
    p_full_name: input.fullName ?? null,
    p_interests: input.researchInterests ?? [],
    p_double_opt_in: settings.newsletterDoubleOptIn,
  });
  if (error) throw new Error(error.message);
  const res = data as {
    status: string;
    email: string;
    full_name?: string | null;
    verification_token?: string | null;
    unsubscribe_token: string;
  };
  if (res.status === "duplicate") {
    return { status: "duplicate", message: "This email address is already subscribed to TDD briefings." };
  }
  return {
    status: "created",
    subscriber: {
      id: crypto.randomUUID(),
      email: res.email,
      fullName: res.full_name ?? null,
      researchInterests: input.researchInterests ?? [],
      status: settings.newsletterDoubleOptIn ? "pending_verification" : "active",
      verificationToken: res.verification_token ?? null,
      unsubscribeToken: res.unsubscribe_token,
      consentGiven: input.consentGiven,
      createdAt: new Date().toISOString(),
    },
  };
}

export async function sbVerifyNewsletterToken(token: string): Promise<NewsletterSubscriber | null> {
  const db = await getDbClient();
  const { data } = await db.rpc("verify_newsletter_token", { p_token: token });
  const res = data as { verified?: boolean; email?: string; full_name?: string | null } | null;
  if (!res?.verified || !res.email) return null;
  return {
    id: crypto.randomUUID(),
    email: res.email,
    fullName: res.full_name ?? null,
    researchInterests: [],
    status: "active",
    unsubscribeToken: "",
    consentGiven: true,
    createdAt: new Date().toISOString(),
  };
}

export async function sbUnsubscribeByToken(token: string): Promise<NewsletterSubscriber | null> {
  const db = await getDbClient();
  const { data } = await db.rpc("unsubscribe_newsletter_token", { p_token: token });
  const res = data as { unsubscribed?: boolean; email?: string } | null;
  if (!res?.unsubscribed || !res.email) return null;
  return {
    id: crypto.randomUUID(),
    email: res.email,
    researchInterests: [],
    status: "unsubscribed",
    unsubscribeToken: token,
    consentGiven: false,
    createdAt: new Date().toISOString(),
  };
}

export async function sbListNewsletterSubscribersAdmin(): Promise<NewsletterSubscriber[]> {
  const db = await getDbClient();
  const { data } = await db.from("newsletter_subscribers").select("*").order("created_at", { ascending: false });
  return (data ?? []).map((s) => ({
    id: s.id,
    email: s.email,
    fullName: s.full_name,
    researchInterests: Array.isArray(s.research_interests) ? s.research_interests : [],
    status: s.status,
    verificationToken: s.verification_token,
    unsubscribeToken: s.unsubscribe_token,
    verifiedAt: s.verified_at,
    unsubscribedAt: s.unsubscribed_at,
    consentGiven: Boolean(s.consent_given),
    consentTimestamp: s.consent_timestamp,
    createdAt: s.created_at,
  }));
}

export async function sbListNewsletterCampaignsAdmin(): Promise<NewsletterCampaign[]> {
  const db = await getDbClient();
  const { data } = await db.from("newsletter_campaigns").select("*").order("created_at", { ascending: false });
  return (data ?? []).map((c) => ({
    id: c.id,
    subject: c.subject,
    previewText: c.preview_text,
    bodyHtml: c.body_html,
    bodyMarkdown: c.body_markdown,
    selectedArticleIds: c.selected_article_ids ?? [],
    selectedPublicationIds: c.selected_publication_ids ?? [],
    status: c.status,
    scheduledFor: c.scheduled_for,
    sentAt: c.sent_at,
    recipientCount: c.recipient_count,
    deliveredCount: c.delivered_count,
    bouncedCount: c.bounced_count,
    failedCount: c.failed_count,
    createdAt: c.created_at,
  }));
}

export async function sbCreateNewsletterCampaign(
  actor: UserProfile,
  input: {
    subject: string;
    previewText?: string | null;
    bodyMarkdown: string;
    bodyHtml: string;
    selectedArticleIds: string[];
    selectedPublicationIds: string[];
    status: NewsletterCampaign["status"];
    scheduledFor?: string | null;
    recipientCount?: number;
    deliveredCount?: number;
    failedCount?: number;
  }
): Promise<NewsletterCampaign> {
  const db = await getDbClient();
  const now = new Date().toISOString();
  const { data, error } = await db
    .from("newsletter_campaigns")
    .insert({
      subject: input.subject,
      preview_text: input.previewText ?? null,
      body_markdown: input.bodyMarkdown,
      body_html: input.bodyHtml,
      selected_article_ids: input.selectedArticleIds,
      selected_publication_ids: input.selectedPublicationIds,
      status: input.status,
      scheduled_for: input.scheduledFor ?? null,
      sent_at: input.status === "sent" ? now : null,
      recipient_count: input.recipientCount ?? 0,
      delivered_count: input.deliveredCount ?? 0,
      failed_count: input.failedCount ?? 0,
      created_by: actor.id,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Unable to create newsletter campaign.");
  await logAudit(db, actor, "newsletter_campaign.created", "newsletter_campaigns", data.id, {
    subject: data.subject,
    status: data.status,
  });
  return {
    id: data.id,
    subject: data.subject,
    previewText: data.preview_text,
    bodyHtml: data.body_html,
    bodyMarkdown: data.body_markdown,
    selectedArticleIds: data.selected_article_ids ?? [],
    selectedPublicationIds: data.selected_publication_ids ?? [],
    status: data.status,
    scheduledFor: data.scheduled_for,
    sentAt: data.sent_at,
    recipientCount: data.recipient_count,
    deliveredCount: data.delivered_count,
    bouncedCount: data.bounced_count,
    failedCount: data.failed_count,
    createdAt: data.created_at,
  };
}

// ----------------------------------------------------------------------------
// Contact Enquiries
// ----------------------------------------------------------------------------
export async function sbCreateContactEnquiry(input: {
  fullName: string;
  email: string;
  organisation?: string;
  subject: string;
  category: ContactEnquiry["category"];
  message: string;
}): Promise<ContactEnquiry> {
  const db = await getDbClient();
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const { error } = await db.from("contact_enquiries").insert({
    id,
    full_name: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    organisation: input.organisation ?? null,
    subject: input.subject.trim(),
    category: input.category,
    message: input.message.trim(),
    status: "new",
  });
  if (error) throw new Error(error.message);
  return {
    id,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    organisation: input.organisation || null,
    subject: input.subject.trim(),
    category: input.category,
    message: input.message.trim(),
    status: "new",
    createdAt: now,
  };
}

export async function sbListContactEnquiriesAdmin(): Promise<ContactEnquiry[]> {
  const db = await getDbClient();
  const { data } = await db.from("contact_enquiries").select("*").order("created_at", { ascending: false });
  return (data ?? []).map((e) => ({
    id: e.id,
    fullName: e.full_name,
    email: e.email,
    organisation: e.organisation,
    subject: e.subject,
    category: e.category,
    message: e.message,
    status: e.status,
    adminNotes: e.admin_notes,
    createdAt: e.created_at,
  }));
}

export async function sbUpdateContactEnquiryStatus(
  actor: UserProfile,
  id: string,
  status: ContactEnquiry["status"],
  adminNotes?: string
): Promise<ContactEnquiry | null> {
  const db = await getDbClient();
  const { data } = await db
    .from("contact_enquiries")
    .update({ status, ...(adminNotes !== undefined ? { admin_notes: adminNotes } : {}) })
    .eq("id", id)
    .select("*")
    .single();
  if (!data) return null;
  await logAudit(db, actor, "enquiry.updated", "contact_enquiries", id, { status });
  return {
    id: data.id,
    fullName: data.full_name,
    email: data.email,
    organisation: data.organisation,
    subject: data.subject,
    category: data.category,
    message: data.message,
    status: data.status,
    adminNotes: data.admin_notes,
    createdAt: data.created_at,
  };
}

// ----------------------------------------------------------------------------
// Media Assets & Supabase Storage
// ----------------------------------------------------------------------------
export async function sbListMediaAssetsAdmin(): Promise<MediaAsset[]> {
  const db = await getDbClient();
  const { data } = await db.from("media_assets").select("*").order("created_at", { ascending: false });
  return (data ?? []).map((m) => ({
    id: m.id,
    fileName: m.file_name,
    storageBucket: m.storage_bucket,
    storagePath: m.storage_path,
    publicUrl: m.public_url,
    mimeType: m.mime_type,
    fileSizeBytes: Number(m.file_size_bytes),
    altText: m.alt_text,
    caption: m.caption,
    credit: m.credit,
    isPrivate: Boolean(m.is_private),
    createdAt: m.created_at,
  }));
}

export async function sbSaveUploadedMediaAsset(
  actor: UserProfile,
  params: { fileName: string; mimeType: string; buffer: Buffer; altText?: string; isPrivate?: boolean }
): Promise<MediaAsset> {
  const db = await getDbClient();
  const bucket = params.isPrivate ? "publications-private" : "public-media";
  const safeBase = params.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `uploads/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeBase}`;
  const id = crypto.randomUUID();

  const { error: uploadErr } = await db.storage
    .from(bucket)
    .upload(storagePath, params.buffer, { contentType: params.mimeType, upsert: false });
  if (uploadErr) throw new Error(uploadErr.message);

  const publicUrl = params.isPrivate ? null : `/api/media/${id}`;
  const { data, error } = await db
    .from("media_assets")
    .insert({
      id,
      file_name: params.fileName,
      storage_bucket: bucket,
      storage_path: storagePath,
      public_url: publicUrl,
      mime_type: params.mimeType,
      file_size_bytes: params.buffer.length,
      alt_text: params.altText || params.fileName,
      is_private: Boolean(params.isPrivate),
      uploaded_by: actor.id,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Unable to record media asset.");
  await logAudit(db, actor, "media.uploaded", "media_assets", id, {
    fileName: params.fileName,
    size: params.buffer.length,
    isPrivate: Boolean(params.isPrivate),
  });
  return {
    id: data.id,
    fileName: data.file_name,
    storageBucket: data.storage_bucket,
    storagePath: data.storage_path,
    publicUrl: data.public_url,
    mimeType: data.mime_type,
    fileSizeBytes: Number(data.file_size_bytes),
    altText: data.alt_text,
    isPrivate: Boolean(data.is_private),
    createdAt: data.created_at,
  };
}

export async function sbDownloadStorageFile(bucket: string, storagePath: string): Promise<Buffer | null> {
  const db = await getDbClient();
  const { data, error } = await db.storage.from(bucket).download(storagePath);
  if (error || !data) return null;
  const arr = await data.arrayBuffer();
  return Buffer.from(arr);
}

// ----------------------------------------------------------------------------
// Users, Audit Logs, Overview & Analytics
// ----------------------------------------------------------------------------
export async function sbListUsersAdmin(): Promise<UserProfile[]> {
  const db = await getDbClient();
  const { data } = await db.from("profiles").select("*").is("deleted_at", null).order("created_at", { ascending: true });
  return (data ?? []).map((p) => ({
    id: p.id,
    email: p.email,
    fullName: p.full_name,
    roleSlug: p.role_slug as RoleSlug,
    title: p.title ?? undefined,
    bio: p.bio ?? undefined,
    avatarUrl: p.avatar_url ?? undefined,
    isActive: p.is_active,
    emailVerified: p.email_verified,
    lastLoginAt: p.last_login_at,
    createdAt: p.created_at,
  }));
}

export async function sbCreateOrUpdateStaffUser(
  actor: UserProfile,
  input: {
    id?: string;
    email: string;
    fullName: string;
    roleSlug: RoleSlug;
    title?: string;
    isActive: boolean;
    password?: string;
  }
): Promise<UserProfile> {
  const db = await getDbClient();
  const admin = createSupabaseAdminClient();
  const cleanEmail = input.email.trim().toLowerCase();

  if (!canActorAssignRole(actor.roleSlug, input.roleSlug)) {
    throw new Error("Only Super Admins may create or assign Administrator or Super Admin accounts.");
  }

  let targetId = input.id;
  if (!targetId) {
    const { data: existing } = await db.from("profiles").select("id, role_slug").eq("email", cleanEmail).maybeSingle();
    if (existing && !canActorAssignRole(actor.roleSlug, existing.role_slug as RoleSlug)) {
      throw new Error("Only Super Admins may modify Administrator or Super Admin accounts.");
    }
    targetId = existing?.id;
  } else {
    const { data: existingById } = await db.from("profiles").select("id, role_slug").eq("id", targetId).maybeSingle();
    if (existingById && !canActorAssignRole(actor.roleSlug, existingById.role_slug as RoleSlug)) {
      throw new Error("Only Super Admins may modify Administrator or Super Admin accounts.");
    }
  }

  if (targetId && admin && input.password) {
    const { error: pwErr } = await admin.auth.admin.updateUserById(targetId, { password: input.password });
    if (pwErr) throw new Error(pwErr.message || "Unable to update user password.");
  }

  if (!targetId && admin) {
    const { data: authRes, error: authErr } = await admin.auth.admin.createUser({
      email: cleanEmail,
      password: input.password || crypto.randomBytes(12).toString("hex"),
      email_confirm: true,
      user_metadata: { full_name: input.fullName },
    });
    if (authErr || !authRes.user) throw new Error(authErr?.message || "Unable to create Auth user.");
    targetId = authRes.user.id;
  }

  if (!targetId) {
    throw new Error("Creating brand-new staff accounts requires SUPABASE_SERVICE_ROLE_KEY or creating the Auth user in Supabase Dashboard first.");
  }

  const { data, error } = await db
    .from("profiles")
    .upsert({
      id: targetId,
      email: cleanEmail,
      full_name: input.fullName,
      role_slug: input.roleSlug,
      title: input.title ?? null,
      is_active: input.isActive,
      email_verified: true,
    })
    .select("*")
    .single();
  if (error || !data) throw new Error(error?.message || "Unable to update user profile.");
  await logAudit(db, actor, input.id ? "user.updated" : "user.created", "profiles", data.id, {
    roleSlug: input.roleSlug,
    isActive: input.isActive,
  });
  return {
    id: data.id,
    email: data.email,
    fullName: data.full_name,
    roleSlug: data.role_slug as RoleSlug,
    title: data.title ?? undefined,
    bio: data.bio ?? undefined,
    avatarUrl: data.avatar_url ?? undefined,
    isActive: data.is_active,
    emailVerified: data.email_verified,
    lastLoginAt: data.last_login_at,
    createdAt: data.created_at,
  };
}

export async function sbListAuditLogsAdmin(limit = 100): Promise<AuditLog[]> {
  const db = await getDbClient();
  const { data } = await db.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(limit);
  return (data ?? []).map((a) => ({
    id: a.id,
    actorId: a.actor_id,
    actorEmail: a.actor_email,
    actorRole: a.actor_role,
    action: a.action,
    resourceType: a.resource_type,
    resourceId: a.resource_id,
    metadata: a.metadata ?? {},
    createdAt: a.created_at,
  }));
}

export async function sbGetAdminOverviewMetrics(user: UserProfile) {
  const [articles, pubs, contributors, subs, enquiries, events, auditLogs] = await Promise.all([
    sbListArticlesForStaff(user),
    sbListAllPublicationsAdmin(),
    sbListContributors(false),
    hasMinimumRole(user.roleSlug, "admin") ? sbListNewsletterSubscribersAdmin() : Promise.resolve([]),
    hasMinimumRole(user.roleSlug, "admin") ? sbListContactEnquiriesAdmin() : Promise.resolve([]),
    sbListEvents(true),
    hasMinimumRole(user.roleSlug, "admin") ? sbListAuditLogsAdmin(8) : Promise.resolve([]),
  ]);

  return {
    publishedArticles: articles.filter((a) => a.status === "published").length,
    totalPublications: pubs.filter((p) => p.status === "published").length,
    totalContributors: contributors.length,
    activeSubscribers: subs.filter((s) => s.status === "active").length,
    pendingSubscribers: subs.filter((s) => s.status === "pending_verification").length,
    totalDownloads: pubs.reduce((sum, p) => sum + p.downloadCount, 0),
    totalEnquiries: enquiries.length,
    openEnquiries: enquiries.filter((e) => e.status === "new" || e.status === "in_review").length,
    upcomingEvents: events.filter((e) => e.status === "upcoming").length,
    pendingReviews: articles.filter((a) => a.status === "submitted_for_review" || a.status === "under_editorial_review").length,
    recentArticles: articles.slice(0, 6),
    recentAuditLogs: auditLogs,
  };
}

export async function sbGetAnalyticsSummaryAdmin(): Promise<AnalyticsSummary> {
  const db = await getDbClient();
  const { data } = await db.from("analytics_events").select("*").order("created_at", { ascending: false }).limit(2000);
  const mapped = (data ?? []).map((e) => ({
    id: e.id,
    eventType: e.event_type,
    path: e.path ?? undefined,
    resourceId: e.resource_id ?? undefined,
    searchTerm: e.search_term ?? undefined,
    topicSlug: e.topic_slug ?? undefined,
    createdAt: e.created_at,
  }));
  return buildAnalyticsSummary(mapped);
}

export async function sbRecordPageView(path: string, topicSlug?: string): Promise<void> {
  const db = await getDbClient();
  await db.from("analytics_events").insert({ event_type: "page_view", path, topic_slug: topicSlug ?? null });
}

export async function sbGlobalSearch(params: {
  query: string;
  kind?: string;
  category?: string;
  author?: string;
  dateFrom?: string;
  sort?: "relevance" | "date";
}): Promise<SearchResultItem[]> {
  const q = params.query.trim().toLowerCase();
  const db = await getDbClient();

  if (q.length >= 2) {
    await db.from("analytics_events").insert({ event_type: "search_query", search_term: q });
  }

  const [articlesRes, pubs, contributors, countries, areas, events] = await Promise.all([
    sbListPublishedArticles({ limit: 100 }),
    sbListPublicPublications(),
    sbListContributors(false),
    sbListCountryProfiles(false),
    sbListResearchAreas(),
    sbListEvents(false),
  ]);

  const scoreMatch = (fields: Array<{ text?: string | null; weight: number }>): number => {
    if (!q) return 1;
    const terms = q.split(/\s+/).filter(Boolean);
    let total = 0;
    for (const term of terms) {
      for (const f of fields) {
        if (f.text && f.text.toLowerCase().includes(term)) total += f.weight;
      }
    }
    return total;
  };

  const results: SearchResultItem[] = [];
  for (const a of articlesRes.items) {
    const score = scoreMatch([
      { text: a.title, weight: 5 },
      { text: a.subtitle, weight: 3 },
      { text: a.abstract, weight: 3 },
      { text: a.bodyMarkdown, weight: 1 },
      { text: a.authorName, weight: 2 },
      { text: a.categoryName, weight: 2 },
    ]);
    if (score > 0) {
      results.push({
        id: a.id,
        kind: "Article",
        title: a.title,
        subtitle: a.abstract,
        href: `/research/${a.slug}`,
        category: a.categoryName,
        author: a.authorName,
        date: a.publishedAt ?? a.createdAt,
        relevanceScore: score,
      });
    }
  }
  for (const p of pubs) {
    const score = scoreMatch([
      { text: p.title, weight: 5 },
      { text: p.abstract, weight: 3 },
      { text: p.authorName, weight: 2 },
      { text: p.keywords.join(" "), weight: 2 },
    ]);
    if (score > 0) {
      results.push({
        id: p.id,
        kind: "Publication",
        title: p.title,
        subtitle: p.abstract,
        href: `/publications/${p.slug}`,
        category: p.categoryName,
        author: p.authorName,
        date: p.publishedAt ?? p.createdAt,
        relevanceScore: score,
      });
    }
  }
  for (const c of contributors) {
    const score = scoreMatch([
      { text: c.fullName, weight: 5 },
      { text: c.positionSummary, weight: 3 },
      { text: c.biography, weight: 2 },
      { text: c.researchInterests.join(" "), weight: 3 },
    ]);
    if (score > 0) {
      results.push({
        id: c.id,
        kind: "Contributor",
        title: c.fullName,
        subtitle: c.positionSummary,
        href: `/contributors/${c.slug}`,
        category: c.roleTitle,
        author: c.fullName,
        relevanceScore: score,
      });
    }
  }
  for (const country of countries) {
    const score = scoreMatch([
      { text: country.name, weight: 5 },
      { text: country.overview, weight: 3 },
      { text: country.foreignRelations, weight: 2 },
      { text: country.defencePolicy, weight: 2 },
    ]);
    if (score > 0) {
      results.push({
        id: country.id,
        kind: "Country Profile",
        title: `${country.name} — Country Profile`,
        subtitle: country.overview,
        href: `/intelligence/countries/${country.slug}`,
        category: "Intelligence Desk",
        date: country.lastReviewedAt ?? undefined,
        relevanceScore: score,
      });
    }
  }
  for (const area of areas) {
    const score = scoreMatch([
      { text: area.name, weight: 5 },
      { text: area.shortDescription, weight: 3 },
      { text: area.overview, weight: 2 },
    ]);
    if (score > 0) {
      results.push({
        id: area.id,
        kind: "Research Area",
        title: area.name,
        subtitle: area.shortDescription,
        href: `/research/areas/${area.slug}`,
        category: "Research Programme",
        relevanceScore: score,
      });
    }
  }
  for (const ev of events) {
    const score = scoreMatch([
      { text: ev.title, weight: 5 },
      { text: ev.description, weight: 3 },
      { text: ev.eventType, weight: 2 },
    ]);
    if (score > 0) {
      results.push({
        id: ev.id,
        kind: "Event",
        title: ev.title,
        subtitle: ev.description,
        href: `/events/${ev.slug}`,
        category: ev.eventType,
        date: ev.startsAt,
        relevanceScore: score,
      });
    }
  }

  let filtered = results;
  if (params.kind && params.kind !== "all") filtered = filtered.filter((r) => r.kind.toLowerCase() === params.kind!.toLowerCase());
  if (params.category && params.category !== "all") {
    filtered = filtered.filter((r) => r.category?.toLowerCase().includes(params.category!.toLowerCase()));
  }
  if (params.author) {
    const authQ = params.author.toLowerCase();
    filtered = filtered.filter((r) => r.author?.toLowerCase().includes(authQ));
  }
  if (params.dateFrom) {
    const fromTime = new Date(params.dateFrom).getTime();
    filtered = filtered.filter((r) => r.date && new Date(r.date).getTime() >= fromTime);
  }
  if (params.sort === "date") {
    filtered.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
  } else {
    filtered.sort((a, b) => b.relevanceScore - a.relevanceScore);
  }
  return filtered;
}

// ----------------------------------------------------------------------------
// Demo Content Purge & Restore
// ----------------------------------------------------------------------------
export async function sbRemoveDemoContent(actor: UserProfile): Promise<{ removedCounts: Record<string, number> }> {
  const db = await getDbClient();
  const [arts, pubs, countries, contribs, evs, intel, dss, tls] = await Promise.all([
    db.from("articles").delete().like("id", "70000000-0000-4000-8000-%").select("id"),
    db.from("publications").delete().like("id", "80000000-0000-4000-8000-%").select("id"),
    db.from("country_profiles").delete().eq("is_demonstration", true).select("id"),
    db.from("contributors").delete().eq("is_demonstration", true).select("id"),
    db.from("events").delete().eq("is_demonstration", true).select("id"),
    db.from("intelligence_entries").delete().like("id", "a0000000-0000-4000-8000-%").select("id"),
    db.from("datasets").delete().like("id", "b0000000-0000-4000-8000-%").select("id"),
    db.from("timelines").delete().like("id", "c0000000-0000-4000-8000-%").select("id"),
  ]);
  await db.from("site_settings").update({ demo_content_removed: true, featured_article_ids: [] }).eq("setting_key", "global");
  const removedCounts = {
    articles: arts.data?.length ?? 0,
    publications: pubs.data?.length ?? 0,
    countries: countries.data?.length ?? 0,
    contributors: contribs.data?.length ?? 0,
    events: evs.data?.length ?? 0,
    intelligence: intel.data?.length ?? 0,
    datasets: dss.data?.length ?? 0,
    timelines: tls.data?.length ?? 0,
  };
  await logAudit(db, actor, "demo_content.removed", "site_settings", "global", removedCounts);
  return { removedCounts };
}

export async function sbRestoreDemoContent(actor: UserProfile): Promise<void> {
  const db = await getDbClient();
  const seed = createInitialSeedData(true);

  if (seed.contributors.length) {
    await db.from("contributors").upsert(
      seed.contributors.map((c) => ({
        id: c.id,
        slug: c.slug,
        full_name: c.fullName,
        role_title: c.roleTitle,
        position_summary: c.positionSummary,
        biography: c.biography,
        academic_qualifications: c.academicQualifications ?? null,
        professional_experience: c.professionalExperience ?? null,
        research_interests: c.researchInterests,
        is_demonstration: c.isDemonstration,
        is_active: c.isActive,
        is_featured: c.isFeatured,
        display_order: c.displayOrder,
      }))
    );
  }
  if (seed.articles.length) {
    await db.from("articles").upsert(
      seed.articles.map((a) => ({
        id: a.id,
        slug: a.slug,
        title: a.title,
        subtitle: a.subtitle ?? null,
        abstract: a.abstract,
        body_markdown: a.bodyMarkdown,
        cover_image_url: a.coverImageUrl ?? null,
        cover_image_alt: a.coverImageAlt ?? null,
        contributor_id: a.contributorId ?? null,
        category_id: a.categoryId ?? null,
        research_area_id: a.researchAreaId ?? null,
        status: a.status,
        article_type: a.articleType,
        is_featured: a.isFeatured,
        is_tdd_perspective: a.isTddPerspective,
        reading_time_minutes: a.readingTimeMinutes,
        footnotes: a.footnotes,
        citations: a.citations,
        bibliography: a.bibliography,
        published_at: a.publishedAt ?? null,
      }))
    );
  }
  if (seed.publications.length) {
    await db.from("publications").upsert(
      seed.publications.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle ?? null,
        abstract: p.abstract,
        category_id: p.categoryId ?? null,
        research_area_id: p.researchAreaId ?? null,
        author_name: p.authorName,
        contributor_id: p.contributorId ?? null,
        page_count: p.pageCount ?? null,
        publication_year: p.publicationYear,
        published_at: p.publishedAt ?? null,
        doi: p.doi ?? null,
        keywords: p.keywords,
        citation_apa: p.citationApa ?? null,
        citation_chicago: p.citationChicago ?? null,
        citation_mla: p.citationMla ?? null,
        is_public: p.isPublic,
        is_featured: p.isFeatured,
        status: p.status,
        pdf_url: p.pdfUrl ?? null,
      }))
    );
  }
  if (seed.countryProfiles.length) {
    await db.from("country_profiles").upsert(
      seed.countryProfiles.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        iso_code: c.isoCode,
        region_id: c.regionId ?? null,
        capital: c.capital ?? null,
        population_estimate: c.populationEstimate ?? null,
        gdp_nominal_estimate: c.gdpNominalEstimate ?? null,
        overview: c.overview,
        political_system: c.politicalSystem,
        economy_summary: c.economySummary,
        foreign_relations: c.foreignRelations,
        strategic_partnerships: c.strategicPartnerships,
        defence_policy: c.defencePolicy,
        major_developments: c.majorDevelopments,
        historical_context: c.historicalContext,
        indicators: c.indicators,
        status: c.status,
        is_demonstration: c.isDemonstration,
      }))
    );
  }
  if (seed.intelligenceEntries.length) {
    await db.from("intelligence_entries").upsert(
      seed.intelligenceEntries.map((i) => ({
        id: i.id,
        slug: i.slug,
        headline: i.headline,
        entry_type: i.entryType,
        country_or_region: i.countryOrRegion,
        region_id: i.regionId ?? null,
        country_id: i.countryId ?? null,
        subject: i.subject,
        occurred_at: i.occurredAt,
        verification_status: i.verificationStatus,
        confidence_assessment: i.confidenceAssessment,
        analytical_context: i.analyticalContext,
        verification_methodology: i.verificationMethodology ?? null,
        geolocation_note: i.geolocationNote ?? null,
        status: i.status,
      }))
    );
  }
  if (seed.datasets.length) {
    await db.from("datasets").upsert(
      seed.datasets.map((d) => ({
        id: d.id,
        slug: d.slug,
        title: d.title,
        category: d.category,
        description: d.description,
        methodology: d.methodology,
        limitations: d.limitations,
        coverage_period: d.coveragePeriod,
        last_updated_label: d.lastUpdatedLabel,
        chart_type: d.chartType,
        series_data: d.seriesData,
        tabular_data: d.tabularData,
        status: d.status,
      }))
    );
  }
  if (seed.timelines.length) {
    await db.from("timelines").upsert(
      seed.timelines.map((t) => ({
        id: t.id,
        slug: t.slug,
        title: t.title,
        description: t.description,
        region_id: t.regionId ?? null,
        status: t.status,
      }))
    );
  }
  if (seed.events.length) {
    await db.from("events").upsert(
      seed.events.map((e) => ({
        id: e.id,
        slug: e.slug,
        title: e.title,
        event_type: e.eventType,
        description: e.description,
        starts_at: e.startsAt,
        ends_at: e.endsAt ?? null,
        timezone: e.timezone,
        format: e.format,
        venue_details: e.venueDetails ?? null,
        private_meeting_link: e.privateMeetingLink ?? null,
        registration_limit: e.registrationLimit,
        status: e.status,
        is_demonstration: e.isDemonstration,
      }))
    );
  }

  await db
    .from("site_settings")
    .update({ demo_content_removed: false, featured_article_ids: seed.siteSettings.featuredArticleIds })
    .eq("setting_key", "global");
  await logAudit(db, actor, "demo_content.restored", "site_settings", "global");
}
