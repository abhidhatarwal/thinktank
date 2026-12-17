import crypto from "node:crypto";
import { mutateLocalStore, readLocalStore, saveLocalUpload } from "../data/local-store";
import { buildAnalyticsSummary, createInitialSeedData } from "../data/seed-data";
import {
  buildCitations,
  canActorAssignRole,
  canTransitionArticleStatus,
  estimateReadingTimeMinutes,
  hasMinimumRole,
  hashPassword,
} from "../security";
import { isSupabaseConfigured } from "../supabase/config";
import * as sb from "./supabase-repository";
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

// ----------------------------------------------------------------------------
// Hydration helpers for Local Store
// ----------------------------------------------------------------------------
function hydrateArticle(raw: Article, store: ReturnType<typeof readLocalStore>): Article {
  const contributor = store.contributors.find((c) => c.id === raw.contributorId);
  const category = store.articleCategories.find((c) => c.id === raw.categoryId);
  const area = store.researchAreas.find((r) => r.id === raw.researchAreaId);
  return {
    ...raw,
    authorName: contributor?.fullName ?? raw.authorName ?? "TDD Research Desk",
    authorRoleTitle: contributor?.roleTitle ?? raw.authorRoleTitle ?? "Research Fellow",
    authorBio: contributor?.positionSummary ?? raw.authorBio,
    authorPhotoUrl: contributor?.photoUrl ?? raw.authorPhotoUrl,
    categoryName: category?.name ?? raw.categoryName ?? "Strategic Affairs",
    categorySlug: category?.slug ?? raw.categorySlug ?? "strategic-affairs",
    researchAreaName: area?.name ?? raw.researchAreaName,
  };
}

function hydratePublication(raw: Publication, store: ReturnType<typeof readLocalStore>): Publication {
  const category = store.publicationCategories.find((c) => c.id === raw.categoryId);
  const area = store.researchAreas.find((r) => r.id === raw.researchAreaId);
  return {
    ...raw,
    categoryName: category?.name ?? raw.categoryName ?? "Research Papers",
    categorySlug: category?.slug ?? raw.categorySlug ?? "research-papers",
    researchAreaName: area?.name ?? raw.researchAreaName,
  };
}

function hydrateEvent(raw: TddEvent, store: ReturnType<typeof readLocalStore>, includePrivateLink = false): TddEvent {
  const regCount = store.eventRegistrations.filter(
    (r) => r.eventId === raw.id && r.approvalStatus !== "cancelled" && r.approvalStatus !== "declined"
  ).length;
  return {
    ...raw,
    privateMeetingLink: includePrivateLink ? raw.privateMeetingLink : null,
    registrationCount: regCount,
  };
}

// ----------------------------------------------------------------------------
// Site Settings, Navigation & Pages
// ----------------------------------------------------------------------------
export async function getSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured()) return sb.sbGetSiteSettings();
  return readLocalStore().siteSettings;
}

export async function updateSiteSettings(actor: UserProfile, updates: Partial<SiteSettings>): Promise<SiteSettings> {
  if (isSupabaseConfigured()) return sb.sbUpdateSiteSettings(actor, updates);

  return mutateLocalStore((store) => {
    store.siteSettings = { ...store.siteSettings, ...updates };
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "settings.updated",
      resourceType: "site_settings",
      resourceId: "global",
      metadata: { fields: Object.keys(updates) },
      createdAt: new Date().toISOString(),
    });
    return store.siteSettings;
  });
}

export async function getNavigationItems(location?: NavigationItem["location"]): Promise<NavigationItem[]> {
  if (isSupabaseConfigured()) return sb.sbGetNavigationItems(location);
  const items = readLocalStore().navigationItems.filter((n) => n.isVisible);
  const filtered = location ? items.filter((i) => i.location === location) : items;
  return filtered.sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getAllNavigationItemsAdmin(): Promise<NavigationItem[]> {
  if (isSupabaseConfigured()) return sb.sbGetAllNavigationItemsAdmin();
  return readLocalStore().navigationItems.sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function upsertNavigationItem(actor: UserProfile, item: Omit<NavigationItem, "id"> & { id?: string }): Promise<NavigationItem> {
  if (isSupabaseConfigured()) return sb.sbUpsertNavigationItem(actor, item);
  return mutateLocalStore((store) => {
    const id = item.id || crypto.randomUUID();
    const record: NavigationItem = { ...item, id };
    const idx = store.navigationItems.findIndex((n) => n.id === id);
    if (idx >= 0) store.navigationItems[idx] = record;
    else store.navigationItems.push(record);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "navigation.upsert",
      resourceType: "navigation_items",
      resourceId: id,
      metadata: { label: record.label, href: record.href },
      createdAt: new Date().toISOString(),
    });
    return record;
  });
}

export async function deleteNavigationItem(actor: UserProfile, id: string): Promise<void> {
  if (isSupabaseConfigured()) return sb.sbDeleteNavigationItem(actor, id);
  mutateLocalStore((store) => {
    store.navigationItems = store.navigationItems.filter((n) => n.id !== id);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "navigation.delete",
      resourceType: "navigation_items",
      resourceId: id,
      metadata: {},
      createdAt: new Date().toISOString(),
    });
  });
}

export async function getWebsitePageBySlug(slug: string, includeUnpublished = false): Promise<WebsitePage | null> {
  if (isSupabaseConfigured()) return sb.sbGetWebsitePageBySlug(slug, includeUnpublished);
  const page = readLocalStore().websitePages.find((p) => p.slug === slug);
  if (!page) return null;
  if (!includeUnpublished && !page.isPublished) return null;
  return page;
}

export async function listWebsitePagesAdmin(): Promise<WebsitePage[]> {
  if (isSupabaseConfigured()) return sb.sbListWebsitePagesAdmin();
  return readLocalStore().websitePages;
}

export async function upsertWebsitePage(actor: UserProfile, page: Omit<WebsitePage, "id" | "updatedAt"> & { id?: string }): Promise<WebsitePage> {
  if (isSupabaseConfigured()) return sb.sbUpsertWebsitePage(actor, page);
  return mutateLocalStore((store) => {
    const id = page.id || crypto.randomUUID();
    const record: WebsitePage = { ...page, id, updatedAt: new Date().toISOString() };
    const idx = store.websitePages.findIndex((p) => p.id === id || p.slug === record.slug);
    if (idx >= 0) store.websitePages[idx] = record;
    else store.websitePages.push(record);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "website_page.upsert",
      resourceType: "website_pages",
      resourceId: id,
      metadata: { slug: record.slug },
      createdAt: new Date().toISOString(),
    });
    return record;
  });
}

// ----------------------------------------------------------------------------
// Research Areas, Categories, Tags
// ----------------------------------------------------------------------------
export async function listResearchAreas(): Promise<ResearchArea[]> {
  if (isSupabaseConfigured()) return sb.sbListResearchAreas();
  return readLocalStore()
    .researchAreas.filter((r) => r.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getResearchAreaBySlug(slug: string): Promise<ResearchArea | null> {
  if (isSupabaseConfigured()) return sb.sbGetResearchAreaBySlug(slug);
  return readLocalStore().researchAreas.find((r) => r.slug === slug && r.isActive) ?? null;
}

export async function listArticleCategories(): Promise<ArticleCategory[]> {
  if (isSupabaseConfigured()) return sb.sbListArticleCategories();
  return readLocalStore()
    .articleCategories.filter((c) => c.isActive)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function createArticleCategory(actor: UserProfile, input: { name: string; slug: string; description?: string }): Promise<ArticleCategory> {
  if (isSupabaseConfigured()) return sb.sbCreateArticleCategory(actor, input);
  return mutateLocalStore((store) => {
    const cat: ArticleCategory = {
      id: crypto.randomUUID(),
      name: input.name,
      slug: input.slug,
      description: input.description,
      displayOrder: store.articleCategories.length + 1,
      isActive: true,
    };
    store.articleCategories.push(cat);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "category.created",
      resourceType: "article_categories",
      resourceId: cat.id,
      metadata: { slug: cat.slug },
      createdAt: new Date().toISOString(),
    });
    return cat;
  });
}

export async function listArticleTags(): Promise<ArticleTag[]> {
  if (isSupabaseConfigured()) return sb.sbListArticleTags();
  return readLocalStore().articleTags;
}

export async function createArticleTag(actor: UserProfile, input: { name: string; slug: string }): Promise<ArticleTag> {
  if (isSupabaseConfigured()) return sb.sbCreateArticleTag(actor, input);
  return mutateLocalStore((store) => {
    const tag: ArticleTag = { id: crypto.randomUUID(), name: input.name, slug: input.slug };
    store.articleTags.push(tag);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "tag.created",
      resourceType: "article_tags",
      resourceId: tag.id,
      metadata: { slug: tag.slug },
      createdAt: new Date().toISOString(),
    });
    return tag;
  });
}

// ----------------------------------------------------------------------------
// Articles & Editorial Workflow
// ----------------------------------------------------------------------------
export async function listPublishedArticles(options?: {
  categorySlug?: string;
  researchAreaSlug?: string;
  contributorSlug?: string;
  featuredOnly?: boolean;
  perspectivesOnly?: boolean;
  limit?: number;
  offset?: number;
}): Promise<{ items: Article[]; total: number }> {
  if (isSupabaseConfigured()) return sb.sbListPublishedArticles(options);
  const store = readLocalStore();
  let items = store.articles
    .filter((a) => a.status === "published")
    .map((a) => hydrateArticle(a, store));

  if (options?.categorySlug && options.categorySlug !== "all") {
    items = items.filter((a) => a.categorySlug === options.categorySlug);
  }
  if (options?.researchAreaSlug) {
    const area = store.researchAreas.find((r) => r.slug === options.researchAreaSlug);
    items = area ? items.filter((a) => a.researchAreaId === area.id) : [];
  }
  if (options?.contributorSlug) {
    const c = store.contributors.find((x) => x.slug === options.contributorSlug);
    items = c ? items.filter((a) => a.contributorId === c.id) : [];
  }
  if (options?.featuredOnly) {
    items = items.filter((a) => a.isFeatured);
  }
  if (options?.perspectivesOnly) {
    items = items.filter((a) => a.isTddPerspective);
  }

  items.sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());

  const total = items.length;
  const offset = options?.offset ?? 0;
  const limit = options?.limit ?? total;
  return { items: items.slice(offset, offset + limit), total };
}

export async function getPublishedArticleBySlug(slug: string): Promise<Article | null> {
  if (isSupabaseConfigured()) return sb.sbGetPublishedArticleBySlug(slug);
  const store = readLocalStore();
  const found = store.articles.find((a) => a.slug === slug && a.status === "published");
  if (!found) return null;
  return hydrateArticle(found, store);
}

export async function incrementArticleView(articleId: string, topicSlug?: string): Promise<void> {
  if (isSupabaseConfigured()) return sb.sbIncrementArticleView(articleId, topicSlug);
  mutateLocalStore((store) => {
    const article = store.articles.find((a) => a.id === articleId);
    if (article) article.viewCount += 1;
    store.analyticsEvents.push({
      id: crypto.randomUUID(),
      eventType: "article_view",
      resourceId: articleId,
      topicSlug,
      createdAt: new Date().toISOString(),
    });
  });
}

export async function listArticlesForStaff(user: UserProfile): Promise<Article[]> {
  if (isSupabaseConfigured()) return sb.sbListArticlesForStaff(user);
  const store = readLocalStore();
  let items = store.articles.map((a) => hydrateArticle(a, store));
  if (user.roleSlug === "researcher") {
    items = items.filter((a) => a.createdBy === user.id);
  }
  return items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export async function getArticleByIdForStaff(user: UserProfile, id: string): Promise<Article | null> {
  if (isSupabaseConfigured()) return sb.sbGetArticleByIdForStaff(user, id);
  const store = readLocalStore();
  const found = store.articles.find((a) => a.id === id);
  if (!found) return null;
  if (user.roleSlug === "researcher" && found.createdBy && found.createdBy !== user.id) {
    return null;
  }
  return hydrateArticle(found, store);
}

export async function upsertArticle(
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
  if (isSupabaseConfigured()) return sb.sbUpsertArticle(actor, input);
  const store = readLocalStore();
  const existing = input.id ? store.articles.find((a) => a.id === input.id) : undefined;
  const targetStatus: ArticleStatus = input.status ?? existing?.status ?? "draft";
  const fromStatus: ArticleStatus = existing?.status ?? "draft";

  if (existing && actor.roleSlug === "researcher" && existing.createdBy && existing.createdBy !== actor.id) {
    return { success: false, error: "Researchers can only edit their own submissions.", status: 403 };
  }

  const transition = canTransitionArticleStatus(actor.roleSlug, fromStatus, targetStatus);
  if (!transition.allowed) {
    return { success: false, error: transition.reason || "Workflow transition denied.", status: 403 };
  }

  // Duplicate slug check
  const slugConflict = store.articles.find((a) => a.slug === input.slug && a.id !== existing?.id);
  if (slugConflict) {
    return { success: false, error: "An article with this URL slug already exists.", status: 409 };
  }

  const saved = mutateLocalStore((draft) => {
    const now = new Date().toISOString();
    const readingTime = input.readingTimeMinutes || estimateReadingTimeMinutes(input.bodyMarkdown);
    const id = existing?.id || crypto.randomUUID();
    const publishedAt =
      targetStatus === "published" ? existing?.publishedAt || now : existing?.publishedAt || null;

    const record: Article = {
      id,
      slug: input.slug,
      title: input.title,
      subtitle: input.subtitle ?? null,
      abstract: input.abstract,
      bodyMarkdown: input.bodyMarkdown,
      coverImageUrl: input.coverImageUrl ?? existing?.coverImageUrl ?? "/covers/cover-maritime.svg",
      coverImageAlt: input.coverImageAlt ?? null,
      coverImageCaption: input.coverImageCaption ?? null,
      coverImageCredit: input.coverImageCredit ?? null,
      contributorId: input.contributorId ?? existing?.contributorId ?? null,
      categoryId: input.categoryId ?? existing?.categoryId ?? null,
      researchAreaId: input.researchAreaId ?? existing?.researchAreaId ?? null,
      tags: input.tags ?? existing?.tags ?? [],
      status: targetStatus,
      articleType: input.articleType ?? existing?.articleType ?? "analysis",
      isFeatured: input.isFeatured ?? existing?.isFeatured ?? false,
      isTddPerspective: input.isTddPerspective ?? existing?.isTddPerspective ?? false,
      readingTimeMinutes: readingTime,
      footnotes: input.footnotes ?? existing?.footnotes ?? [],
      citations: input.citations ?? existing?.citations ?? [],
      bibliography: input.bibliography ?? existing?.bibliography ?? [],
      viewCount: existing?.viewCount ?? 0,
      publishedAt,
      scheduledFor: input.scheduledFor ?? existing?.scheduledFor ?? null,
      seoTitle: input.seoTitle ?? null,
      seoDescription: input.seoDescription ?? null,
      seoKeywords: input.seoKeywords ?? [],
      canonicalUrl: input.canonicalUrl ?? null,
      isIndexable: input.isIndexable ?? true,
      createdBy: existing?.createdBy ?? actor.id,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    const idx = draft.articles.findIndex((a) => a.id === id);
    if (idx >= 0) draft.articles[idx] = record;
    else draft.articles.unshift(record);

    // Save immutable version snapshot
    const priorVersions = draft.articleVersions.filter((v) => v.articleId === id);
    const nextVersion: ArticleVersion = {
      id: crypto.randomUUID(),
      articleId: id,
      versionNumber: priorVersions.length + 1,
      title: record.title,
      subtitle: record.subtitle,
      abstract: record.abstract,
      bodyMarkdown: record.bodyMarkdown,
      status: record.status,
      changeSummary: input.changeSummary || (existing ? "Updated article" : "Created draft"),
      createdBy: actor.id,
      createdAt: now,
    };
    draft.articleVersions.unshift(nextVersion);

    if (fromStatus !== targetStatus || !existing) {
      draft.editorialReviews.unshift({
        id: crypto.randomUUID(),
        articleId: id,
        articleTitle: record.title,
        reviewerId: actor.id,
        reviewerName: actor.fullName,
        fromStatus,
        toStatus: targetStatus,
        decision: targetStatus === "submitted_for_review" ? "submitted" : targetStatus,
        notes: input.changeSummary || `Status set to ${targetStatus}.`,
        createdAt: now,
      });
    }

    draft.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: existing ? "article.updated" : "article.created",
      resourceType: "articles",
      resourceId: id,
      metadata: { slug: record.slug, status: record.status },
      createdAt: now,
    });

    return hydrateArticle(record, draft);
  });

  return { success: true, article: saved };
}

export async function transitionArticleWorkflow(
  actor: UserProfile,
  articleId: string,
  toStatus: ArticleStatus,
  notes: string,
  scheduledFor?: string | null
): Promise<{ success: true; article: Article } | { success: false; error: string; status: number }> {
  if (isSupabaseConfigured()) return sb.sbTransitionArticleWorkflow(actor, articleId, toStatus, notes, scheduledFor);
  const store = readLocalStore();
  const existing = store.articles.find((a) => a.id === articleId);
  if (!existing) return { success: false, error: "Article not found.", status: 404 };

  if (actor.roleSlug === "researcher" && existing.createdBy !== actor.id) {
    return { success: false, error: "Researchers may only submit their own articles.", status: 403 };
  }

  const check = canTransitionArticleStatus(actor.roleSlug, existing.status, toStatus);
  if (!check.allowed) {
    return { success: false, error: check.reason || "Workflow transition denied.", status: 403 };
  }

  const updated = mutateLocalStore((draft) => {
    const target = draft.articles.find((a) => a.id === articleId)!;
    const fromStatus = target.status;
    target.status = toStatus;
    target.updatedAt = new Date().toISOString();
    if (toStatus === "published" && !target.publishedAt) {
      target.publishedAt = new Date().toISOString();
    }
    if (toStatus === "scheduled" && scheduledFor) {
      target.scheduledFor = scheduledFor;
    }

    draft.editorialReviews.unshift({
      id: crypto.randomUUID(),
      articleId,
      articleTitle: target.title,
      reviewerId: actor.id,
      reviewerName: actor.fullName,
      fromStatus,
      toStatus,
      decision: toStatus,
      notes,
      createdAt: new Date().toISOString(),
    });

    draft.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "article.workflow_transition",
      resourceType: "articles",
      resourceId: articleId,
      metadata: { fromStatus, toStatus, notes },
      createdAt: new Date().toISOString(),
    });

    return hydrateArticle(target, draft);
  });

  return { success: true, article: updated };
}

export async function listEditorialReviews(articleId?: string): Promise<EditorialReview[]> {
  if (isSupabaseConfigured()) return sb.sbListEditorialReviews(articleId);
  const reviews = readLocalStore().editorialReviews;
  const filtered = articleId ? reviews.filter((r) => r.articleId === articleId) : reviews;
  return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function listArticleVersions(articleId: string): Promise<ArticleVersion[]> {
  if (isSupabaseConfigured()) return sb.sbListArticleVersions(articleId);
  return readLocalStore()
    .articleVersions.filter((v) => v.articleId === articleId)
    .sort((a, b) => b.versionNumber - a.versionNumber);
}

// ----------------------------------------------------------------------------
// Saved Articles (Bookmarks)
// ----------------------------------------------------------------------------
export async function listSavedArticleIds(profileId: string): Promise<string[]> {
  if (isSupabaseConfigured()) return sb.sbListSavedArticleIds(profileId);
  return readLocalStore()
    .savedArticles.filter((s) => s.profileId === profileId)
    .map((s) => s.articleId);
}

export async function toggleSavedArticle(profileId: string, articleId: string): Promise<{ saved: boolean }> {
  if (isSupabaseConfigured()) return sb.sbToggleSavedArticle(profileId, articleId);
  return mutateLocalStore((store) => {
    const idx = store.savedArticles.findIndex((s) => s.profileId === profileId && s.articleId === articleId);
    if (idx >= 0) {
      store.savedArticles.splice(idx, 1);
      return { saved: false };
    }
    store.savedArticles.push({
      id: crypto.randomUUID(),
      profileId,
      articleId,
      createdAt: new Date().toISOString(),
    });
    return { saved: true };
  });
}

// ----------------------------------------------------------------------------
// Publications Library
// ----------------------------------------------------------------------------
export async function listPublicationCategories(): Promise<PublicationCategory[]> {
  if (isSupabaseConfigured()) return sb.sbListPublicationCategories();
  return readLocalStore().publicationCategories.sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function listPublicPublications(filters?: {
  categorySlug?: string;
  year?: number;
  author?: string;
  subjectSlug?: string;
}): Promise<Publication[]> {
  if (isSupabaseConfigured()) return sb.sbListPublicPublications(filters);
  const store = readLocalStore();
  let items = store.publications
    .filter((p) => p.status === "published" && p.isPublic)
    .map((p) => hydratePublication(p, store));

  if (filters?.categorySlug && filters.categorySlug !== "all") {
    items = items.filter((p) => p.categorySlug === filters.categorySlug);
  }
  if (filters?.year) {
    items = items.filter((p) => p.publicationYear === filters.year);
  }
  if (filters?.author) {
    const q = filters.author.toLowerCase();
    items = items.filter((p) => p.authorName.toLowerCase().includes(q));
  }
  if (filters?.subjectSlug) {
    const area = store.researchAreas.find((r) => r.slug === filters.subjectSlug);
    items = area ? items.filter((p) => p.researchAreaId === area.id) : [];
  }

  return items.sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime());
}

export async function getPublicationBySlug(slug: string, includeRestricted = false): Promise<Publication | null> {
  if (isSupabaseConfigured()) return sb.sbGetPublicationBySlug(slug, includeRestricted);
  const store = readLocalStore();
  const found = store.publications.find((p) => p.slug === slug);
  if (!found) return null;
  if (!includeRestricted && (found.status !== "published" || !found.isPublic)) return null;
  return hydratePublication(found, store);
}

export async function getPublicationById(id: string): Promise<Publication | null> {
  if (isSupabaseConfigured()) return sb.sbGetPublicationById(id);
  const store = readLocalStore();
  const found = store.publications.find((p) => p.id === id);
  return found ? hydratePublication(found, store) : null;
}

export async function listAllPublicationsAdmin(): Promise<Publication[]> {
  if (isSupabaseConfigured()) return sb.sbListAllPublicationsAdmin();
  const store = readLocalStore();
  return store.publications.map((p) => hydratePublication(p, store));
}

export async function upsertPublication(
  actor: UserProfile,
  input: Omit<Publication, "id" | "createdAt" | "updatedAt" | "downloadCount"> & { id?: string }
): Promise<Publication> {
  if (isSupabaseConfigured()) return sb.sbUpsertPublication(actor, input);
  return mutateLocalStore((store) => {
    const now = new Date().toISOString();
    const existing = input.id ? store.publications.find((p) => p.id === input.id) : undefined;
    const id = existing?.id || crypto.randomUUID();
    const citations = buildCitations({
      authorName: input.authorName,
      title: input.title,
      year: input.publicationYear,
      doi: input.doi,
    });

    const record: Publication = {
      ...input,
      id,
      pdfUrl: input.pdfUrl || `/api/publications/${id}/download`,
      citationApa: input.citationApa || citations.apa,
      citationChicago: input.citationChicago || citations.chicago,
      citationMla: input.citationMla || citations.mla,
      publishedAt: input.status === "published" ? existing?.publishedAt || now : null,
      downloadCount: existing?.downloadCount ?? 0,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    const idx = store.publications.findIndex((p) => p.id === id);
    if (idx >= 0) store.publications[idx] = record;
    else store.publications.unshift(record);

    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: existing ? "publication.updated" : "publication.created",
      resourceType: "publications",
      resourceId: id,
      metadata: { slug: record.slug, isPublic: record.isPublic },
      createdAt: now,
    });

    return hydratePublication(record, store);
  });
}

export async function recordPublicationDownload(publicationId: string): Promise<void> {
  if (isSupabaseConfigured()) return sb.sbRecordPublicationDownload(publicationId);
  mutateLocalStore((store) => {
    const pub = store.publications.find((p) => p.id === publicationId);
    if (pub) pub.downloadCount += 1;
    store.analyticsEvents.push({
      id: crypto.randomUUID(),
      eventType: "publication_download",
      resourceId: publicationId,
      createdAt: new Date().toISOString(),
    });
  });
}

// ----------------------------------------------------------------------------
// Contributors
// ----------------------------------------------------------------------------
export async function listContributors(includeInactive = false): Promise<Contributor[]> {
  if (isSupabaseConfigured()) return sb.sbListContributors(includeInactive);
  const items = readLocalStore().contributors;
  const filtered = includeInactive ? items : items.filter((c) => c.isActive);
  return filtered.sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getContributorBySlug(slug: string): Promise<Contributor | null> {
  if (isSupabaseConfigured()) return sb.sbGetContributorBySlug(slug);
  return readLocalStore().contributors.find((c) => c.slug === slug && c.isActive) ?? null;
}

export async function upsertContributor(
  actor: UserProfile,
  input: Omit<Contributor, "id" | "displayOrder"> & { id?: string; displayOrder?: number }
): Promise<Contributor> {
  if (isSupabaseConfigured()) return sb.sbUpsertContributor(actor, input);
  return mutateLocalStore((store) => {
    const existing = input.id ? store.contributors.find((c) => c.id === input.id) : undefined;
    const id = existing?.id || crypto.randomUUID();
    const record: Contributor = {
      ...input,
      id,
      displayOrder: input.displayOrder ?? existing?.displayOrder ?? store.contributors.length + 1,
    };
    const idx = store.contributors.findIndex((c) => c.id === id);
    if (idx >= 0) store.contributors[idx] = record;
    else store.contributors.push(record);

    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: existing ? "contributor.updated" : "contributor.created",
      resourceType: "contributors",
      resourceId: id,
      metadata: { slug: record.slug, isActive: record.isActive },
      createdAt: new Date().toISOString(),
    });
    return record;
  });
}

// ----------------------------------------------------------------------------
// Intelligence Desk: Regions, Countries, Entries, Datasets, Timelines
// ----------------------------------------------------------------------------
export async function listRegions(): Promise<Region[]> {
  if (isSupabaseConfigured()) return sb.sbListRegions();
  return readLocalStore().regions.sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getRegionBySlug(slug: string): Promise<Region | null> {
  if (isSupabaseConfigured()) return sb.sbGetRegionBySlug(slug);
  return readLocalStore().regions.find((r) => r.slug === slug) ?? null;
}

export async function listCountryProfiles(includeDrafts = false): Promise<CountryProfile[]> {
  if (isSupabaseConfigured()) return sb.sbListCountryProfiles(includeDrafts);
  const store = readLocalStore();
  return store.countryProfiles
    .filter((c) => (includeDrafts ? true : c.status === "published"))
    .map((c) => ({
      ...c,
      regionName: store.regions.find((r) => r.id === c.regionId)?.name,
    }));
}

export async function getCountryProfileBySlug(slug: string): Promise<CountryProfile | null> {
  if (isSupabaseConfigured()) return sb.sbGetCountryProfileBySlug(slug);
  const store = readLocalStore();
  const found = store.countryProfiles.find((c) => c.slug === slug && c.status === "published");
  if (!found) return null;
  return {
    ...found,
    regionName: store.regions.find((r) => r.id === found.regionId)?.name,
  };
}

export async function upsertCountryProfile(actor: UserProfile, input: Omit<CountryProfile, "id"> & { id?: string }): Promise<CountryProfile> {
  if (isSupabaseConfigured()) return sb.sbUpsertCountryProfile(actor, input);
  return mutateLocalStore((store) => {
    const id = input.id || crypto.randomUUID();
    const record: CountryProfile = { ...input, id, lastReviewedAt: new Date().toISOString() };
    const idx = store.countryProfiles.findIndex((c) => c.id === id);
    if (idx >= 0) store.countryProfiles[idx] = record;
    else store.countryProfiles.push(record);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "country_profile.upsert",
      resourceType: "country_profiles",
      resourceId: id,
      metadata: { slug: record.slug },
      createdAt: new Date().toISOString(),
    });
    return record;
  });
}

export async function listIntelligenceEntries(options?: {
  entryType?: IntelligenceEntry["entryType"];
  regionId?: string;
  includeDrafts?: boolean;
}): Promise<IntelligenceEntry[]> {
  if (isSupabaseConfigured()) return sb.sbListIntelligenceEntries(options);
  let items = readLocalStore().intelligenceEntries;
  if (!options?.includeDrafts) items = items.filter((e) => e.status === "published");
  if (options?.entryType) items = items.filter((e) => e.entryType === options.entryType);
  if (options?.regionId) items = items.filter((e) => e.regionId === options.regionId);
  return items.sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
}

export async function upsertIntelligenceEntry(
  actor: UserProfile,
  input: Omit<IntelligenceEntry, "id" | "createdAt"> & { id?: string }
): Promise<IntelligenceEntry> {
  if (isSupabaseConfigured()) return sb.sbUpsertIntelligenceEntry(actor, input);
  return mutateLocalStore((store) => {
    const existing = input.id ? store.intelligenceEntries.find((e) => e.id === input.id) : undefined;
    const id = existing?.id || crypto.randomUUID();
    const record: IntelligenceEntry = {
      ...input,
      id,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };
    const idx = store.intelligenceEntries.findIndex((e) => e.id === id);
    if (idx >= 0) store.intelligenceEntries[idx] = record;
    else store.intelligenceEntries.unshift(record);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "intelligence.upsert",
      resourceType: "intelligence_entries",
      resourceId: id,
      metadata: { slug: record.slug },
      createdAt: new Date().toISOString(),
    });
    return record;
  });
}

export async function listDatasets(includeDrafts = false): Promise<Dataset[]> {
  if (isSupabaseConfigured()) return sb.sbListDatasets(includeDrafts);
  const items = readLocalStore().datasets;
  return includeDrafts ? items : items.filter((d) => d.status === "published");
}

export async function upsertDataset(actor: UserProfile, input: Omit<Dataset, "id"> & { id?: string }): Promise<Dataset> {
  if (isSupabaseConfigured()) return sb.sbUpsertDataset(actor, input);
  return mutateLocalStore((store) => {
    const id = input.id || crypto.randomUUID();
    const record: Dataset = { ...input, id };
    const idx = store.datasets.findIndex((d) => d.id === id);
    if (idx >= 0) store.datasets[idx] = record;
    else store.datasets.push(record);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "dataset.upsert",
      resourceType: "datasets",
      resourceId: id,
      metadata: { slug: record.slug },
      createdAt: new Date().toISOString(),
    });
    return record;
  });
}

export async function listTimelines(): Promise<Timeline[]> {
  if (isSupabaseConfigured()) return sb.sbListTimelines();
  return readLocalStore().timelines.filter((t) => t.status === "published");
}

// ----------------------------------------------------------------------------
// Events & Registrations
// ----------------------------------------------------------------------------
export async function listEvents(includeDrafts = false): Promise<TddEvent[]> {
  if (isSupabaseConfigured()) return sb.sbListEvents(includeDrafts);
  const store = readLocalStore();
  return store.events
    .filter((e) => (includeDrafts ? true : e.status !== "draft"))
    .map((e) => hydrateEvent(e, store, includeDrafts))
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
}

export async function getEventBySlug(slug: string, includePrivateLink = false): Promise<TddEvent | null> {
  if (isSupabaseConfigured()) return sb.sbGetEventBySlug(slug, includePrivateLink);
  const store = readLocalStore();
  const found = store.events.find((e) => e.slug === slug && e.status !== "draft");
  if (!found) return null;
  return hydrateEvent(found, store, includePrivateLink);
}

export async function upsertEvent(actor: UserProfile, input: Omit<TddEvent, "id"> & { id?: string }): Promise<TddEvent> {
  if (isSupabaseConfigured()) return sb.sbUpsertEvent(actor, input);
  return mutateLocalStore((store) => {
    const id = input.id || crypto.randomUUID();
    const existing = store.events.find((e) => e.id === id);
    const record: TddEvent = { ...input, id };
    if (existing) {
      const idx = store.events.findIndex((e) => e.id === id);
      store.events[idx] = record;
    } else {
      store.events.unshift(record);
    }
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: existing ? "event.updated" : "event.created",
      resourceType: "events",
      resourceId: id,
      metadata: { slug: record.slug, status: record.status },
      createdAt: new Date().toISOString(),
    });
    return hydrateEvent(record, store, true);
  });
}

export async function registerForEvent(input: {
  eventId: string;
  fullName: string;
  email: string;
  organisation?: string;
  roleTitle?: string;
  notes?: string;
}): Promise<{ success: true; registration: EventRegistration; event: TddEvent } | { success: false; error: string; status: number }> {
  if (isSupabaseConfigured()) return sb.sbRegisterForEvent(input);
  const cleanEmail = input.email.trim().toLowerCase();
  return mutateLocalStore((store) => {
    const event = store.events.find((e) => e.id === input.eventId);
    if (!event) return { success: false, error: "Event not found.", status: 404 };
    if (event.status !== "upcoming") {
      return { success: false, error: "Registration is not open for this event.", status: 400 };
    }

    const activeCount = store.eventRegistrations.filter(
      (r) => r.eventId === event.id && r.approvalStatus !== "cancelled" && r.approvalStatus !== "declined"
    ).length;
    if (activeCount >= event.registrationLimit) {
      return { success: false, error: "This event has reached its registration limit.", status: 400 };
    }

    const dup = store.eventRegistrations.find(
      (r) => r.eventId === event.id && r.email.toLowerCase() === cleanEmail
    );
    if (dup) {
      return { success: false, error: "This email address is already registered for the event.", status: 409 };
    }

    const reg: EventRegistration = {
      id: crypto.randomUUID(),
      eventId: event.id,
      eventTitle: event.title,
      fullName: input.fullName.trim(),
      email: cleanEmail,
      organisation: input.organisation || null,
      roleTitle: input.roleTitle || null,
      notes: input.notes || null,
      approvalStatus: "pending",
      registeredAt: new Date().toISOString(),
    };
    store.eventRegistrations.unshift(reg);
    store.analyticsEvents.push({
      id: crypto.randomUUID(),
      eventType: "event_registration",
      resourceId: event.id,
      createdAt: new Date().toISOString(),
    });
    return { success: true, registration: reg, event: hydrateEvent(event, store, false) };
  });
}

export async function listEventRegistrationsAdmin(eventId?: string): Promise<EventRegistration[]> {
  if (isSupabaseConfigured()) return sb.sbListEventRegistrationsAdmin(eventId);
  const store = readLocalStore();
  const items = eventId ? store.eventRegistrations.filter((r) => r.eventId === eventId) : store.eventRegistrations;
  return items.map((r) => ({
    ...r,
    eventTitle: store.events.find((e) => e.id === r.eventId)?.title ?? "Event",
  }));
}

export async function updateRegistrationApproval(
  actor: UserProfile,
  registrationId: string,
  approvalStatus: EventRegistration["approvalStatus"]
): Promise<{ registration: EventRegistration; privateMeetingLink?: string | null } | null> {
  if (isSupabaseConfigured()) return sb.sbUpdateRegistrationApproval(actor, registrationId, approvalStatus);
  return mutateLocalStore((store) => {
    const reg = store.eventRegistrations.find((r) => r.id === registrationId);
    if (!reg) return null;
    reg.approvalStatus = approvalStatus;
    const event = store.events.find((e) => e.id === reg.eventId);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "event_registration.status_updated",
      resourceType: "event_registrations",
      resourceId: registrationId,
      metadata: { approvalStatus },
      createdAt: new Date().toISOString(),
    });
    return {
      registration: { ...reg, eventTitle: event?.title },
      privateMeetingLink: approvalStatus === "approved" ? event?.privateMeetingLink : null,
    };
  });
}

// ----------------------------------------------------------------------------
// Newsletter Subscribers & Campaigns
// ----------------------------------------------------------------------------
export async function subscribeToNewsletter(input: {
  email: string;
  fullName?: string;
  researchInterests?: string[];
  consentGiven: boolean;
}): Promise<
  | { status: "created" | "reactivated"; subscriber: NewsletterSubscriber }
  | { status: "duplicate"; message: string }
> {
  if (isSupabaseConfigured()) return sb.sbSubscribeToNewsletter(input);
  const cleanEmail = input.email.trim().toLowerCase();
  const store = readLocalStore();
  const doubleOptIn = store.siteSettings.newsletterDoubleOptIn;

  return mutateLocalStore((draft) => {
    const existing = draft.newsletterSubscribers.find((s) => s.email.toLowerCase() === cleanEmail);
    const now = new Date().toISOString();

    if (existing && (existing.status === "active" || existing.status === "pending_verification")) {
      return {
        status: "duplicate" as const,
        message:
          existing.status === "active"
            ? "This email address is already subscribed to TDD briefings."
            : "A verification link has already been prepared for this email address.",
      };
    }

    const verificationToken = crypto.randomBytes(20).toString("hex");

    if (existing) {
      existing.fullName = input.fullName || existing.fullName;
      existing.researchInterests = input.researchInterests ?? existing.researchInterests;
      existing.status = doubleOptIn ? "pending_verification" : "active";
      existing.verificationToken = doubleOptIn ? verificationToken : null;
      existing.verifiedAt = doubleOptIn ? null : now;
      existing.unsubscribedAt = null;
      existing.consentGiven = input.consentGiven;
      existing.consentTimestamp = now;
      return { status: "reactivated" as const, subscriber: existing };
    }

    const sub: NewsletterSubscriber = {
      id: crypto.randomUUID(),
      email: cleanEmail,
      fullName: input.fullName || null,
      researchInterests: input.researchInterests ?? [],
      status: doubleOptIn ? "pending_verification" : "active",
      verificationToken: doubleOptIn ? verificationToken : null,
      unsubscribeToken: crypto.randomBytes(24).toString("hex"),
      verifiedAt: doubleOptIn ? null : now,
      consentGiven: input.consentGiven,
      consentTimestamp: now,
      createdAt: now,
    };

    draft.newsletterSubscribers.unshift(sub);
    draft.consentRecords.push({
      id: crypto.randomUUID(),
      subjectType: "newsletter",
      subjectIdentifier: cleanEmail,
      consented: true,
      preferences: { researchInterests: sub.researchInterests },
      consentedAt: now,
    });
    draft.analyticsEvents.push({
      id: crypto.randomUUID(),
      eventType: "newsletter_signup",
      createdAt: now,
    });
    return { status: "created" as const, subscriber: sub };
  });
}

export async function verifyNewsletterToken(token: string): Promise<NewsletterSubscriber | null> {
  if (isSupabaseConfigured()) return sb.sbVerifyNewsletterToken(token);
  return mutateLocalStore((store) => {
    const sub = store.newsletterSubscribers.find((s) => s.verificationToken === token);
    if (!sub) return null;
    sub.status = "active";
    sub.verifiedAt = new Date().toISOString();
    sub.verificationToken = null;
    return sub;
  });
}

export async function unsubscribeByToken(token: string): Promise<NewsletterSubscriber | null> {
  if (isSupabaseConfigured()) return sb.sbUnsubscribeByToken(token);
  return mutateLocalStore((store) => {
    const sub = store.newsletterSubscribers.find((s) => s.unsubscribeToken === token);
    if (!sub) return null;
    sub.status = "unsubscribed";
    sub.unsubscribedAt = new Date().toISOString();
    return sub;
  });
}

export async function listNewsletterSubscribersAdmin(): Promise<NewsletterSubscriber[]> {
  if (isSupabaseConfigured()) return sb.sbListNewsletterSubscribersAdmin();
  return readLocalStore().newsletterSubscribers;
}

export async function listNewsletterCampaignsAdmin(): Promise<NewsletterCampaign[]> {
  if (isSupabaseConfigured()) return sb.sbListNewsletterCampaignsAdmin();
  return readLocalStore().newsletterCampaigns;
}

export async function createNewsletterCampaign(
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
  if (isSupabaseConfigured()) return sb.sbCreateNewsletterCampaign(actor, input);
  return mutateLocalStore((store) => {
    const now = new Date().toISOString();
    const campaign: NewsletterCampaign = {
      id: crypto.randomUUID(),
      subject: input.subject,
      previewText: input.previewText ?? null,
      bodyHtml: input.bodyHtml,
      bodyMarkdown: input.bodyMarkdown,
      selectedArticleIds: input.selectedArticleIds,
      selectedPublicationIds: input.selectedPublicationIds,
      status: input.status,
      scheduledFor: input.scheduledFor ?? null,
      sentAt: input.status === "sent" ? now : null,
      recipientCount: input.recipientCount ?? 0,
      deliveredCount: input.deliveredCount ?? 0,
      bouncedCount: 0,
      failedCount: input.failedCount ?? 0,
      createdAt: now,
    };
    store.newsletterCampaigns.unshift(campaign);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "newsletter_campaign.created",
      resourceType: "newsletter_campaigns",
      resourceId: campaign.id,
      metadata: { subject: campaign.subject, status: campaign.status },
      createdAt: now,
    });
    return campaign;
  });
}

// ----------------------------------------------------------------------------
// Contact Enquiries
// ----------------------------------------------------------------------------
export async function createContactEnquiry(input: {
  fullName: string;
  email: string;
  organisation?: string;
  subject: string;
  category: ContactEnquiry["category"];
  message: string;
}): Promise<ContactEnquiry> {
  if (isSupabaseConfigured()) return sb.sbCreateContactEnquiry(input);
  return mutateLocalStore((store) => {
    const record: ContactEnquiry = {
      id: crypto.randomUUID(),
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      organisation: input.organisation || null,
      subject: input.subject.trim(),
      category: input.category,
      message: input.message.trim(),
      status: "new",
      createdAt: new Date().toISOString(),
    };
    store.contactEnquiries.unshift(record);
    return record;
  });
}

export async function listContactEnquiriesAdmin(): Promise<ContactEnquiry[]> {
  if (isSupabaseConfigured()) return sb.sbListContactEnquiriesAdmin();
  return readLocalStore().contactEnquiries;
}

export async function updateContactEnquiryStatus(
  actor: UserProfile,
  id: string,
  status: ContactEnquiry["status"],
  adminNotes?: string
): Promise<ContactEnquiry | null> {
  if (isSupabaseConfigured()) return sb.sbUpdateContactEnquiryStatus(actor, id, status, adminNotes);
  return mutateLocalStore((store) => {
    const item = store.contactEnquiries.find((e) => e.id === id);
    if (!item) return null;
    item.status = status;
    if (adminNotes !== undefined) item.adminNotes = adminNotes;
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "enquiry.updated",
      resourceType: "contact_enquiries",
      resourceId: id,
      metadata: { status },
      createdAt: new Date().toISOString(),
    });
    return item;
  });
}

// ----------------------------------------------------------------------------
// Media Assets & Uploads
// ----------------------------------------------------------------------------
export async function listMediaAssetsAdmin(): Promise<MediaAsset[]> {
  if (isSupabaseConfigured()) return sb.sbListMediaAssetsAdmin();
  return readLocalStore().mediaAssets;
}

export async function saveUploadedMediaAsset(
  actor: UserProfile,
  params: {
    fileName: string;
    mimeType: string;
    buffer: Buffer;
    altText?: string;
    isPrivate?: boolean;
  }
): Promise<MediaAsset> {
  if (isSupabaseConfigured()) return sb.sbSaveUploadedMediaAsset(actor, params);
  const { storagePath } = saveLocalUpload(params.fileName, params.buffer);
  const bucket = params.isPrivate ? "publications-private" : "public-media";

  return mutateLocalStore((store) => {
    const id = crypto.randomUUID();
    const asset: MediaAsset = {
      id,
      fileName: params.fileName,
      storageBucket: bucket,
      storagePath,
      publicUrl: params.isPrivate ? null : `/api/media/${id}`,
      mimeType: params.mimeType,
      fileSizeBytes: params.buffer.length,
      altText: params.altText || params.fileName,
      isPrivate: Boolean(params.isPrivate),
      createdAt: new Date().toISOString(),
    };
    store.mediaAssets.unshift(asset);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "media.uploaded",
      resourceType: "media_assets",
      resourceId: id,
      metadata: { fileName: params.fileName, size: params.buffer.length, isPrivate: Boolean(params.isPrivate) },
      createdAt: new Date().toISOString(),
    });
    return asset;
  });
}

// ----------------------------------------------------------------------------
// Users, Permissions, Audit Logs, Analytics & Search
// ----------------------------------------------------------------------------
export async function listUsersAdmin(): Promise<UserProfile[]> {
  if (isSupabaseConfigured()) return sb.sbListUsersAdmin();
  return readLocalStore().users.map(({ passwordHash: _omit, ...rest }) => {
    void _omit;
    return rest;
  });
}

export async function createOrUpdateStaffUser(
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
  if (!canActorAssignRole(actor.roleSlug, input.roleSlug)) {
    throw new Error("Only Super Admins may create or assign Administrator or Super Admin accounts.");
  }
  if (isSupabaseConfigured()) return sb.sbCreateOrUpdateStaffUser(actor, input);
  return mutateLocalStore((store) => {
    const cleanEmail = input.email.trim().toLowerCase();
    const existing = input.id
      ? store.users.find((u) => u.id === input.id)
      : store.users.find((u) => u.email.toLowerCase() === cleanEmail);

    if (existing) {
      if (!canActorAssignRole(actor.roleSlug, existing.roleSlug)) {
        throw new Error("Only Super Admins may modify Administrator or Super Admin accounts.");
      }
      existing.fullName = input.fullName;
      existing.roleSlug = input.roleSlug;
      existing.title = input.title;
      existing.isActive = input.isActive;
      if (input.password) existing.passwordHash = hashPassword(input.password);
      store.auditLogs.unshift({
        id: crypto.randomUUID(),
        actorId: actor.id,
        actorEmail: actor.email,
        actorRole: actor.roleSlug,
        action: "user.updated",
        resourceType: "profiles",
        resourceId: existing.id,
        metadata: { roleSlug: input.roleSlug, isActive: input.isActive },
        createdAt: new Date().toISOString(),
      });
      const { passwordHash: _omit, ...safe } = existing;
      void _omit;
      return safe;
    }

    const newUser = {
      id: crypto.randomUUID(),
      email: cleanEmail,
      fullName: input.fullName,
      roleSlug: input.roleSlug,
      title: input.title,
      isActive: input.isActive,
      emailVerified: true,
      createdAt: new Date().toISOString(),
      passwordHash: hashPassword(input.password || crypto.randomBytes(12).toString("hex")),
    };
    store.users.push(newUser);
    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "user.created",
      resourceType: "profiles",
      resourceId: newUser.id,
      metadata: { roleSlug: input.roleSlug },
      createdAt: new Date().toISOString(),
    });
    const { passwordHash: _omit, ...safe } = newUser;
    void _omit;
    return safe;
  });
}

export async function listAuditLogsAdmin(limit = 100): Promise<AuditLog[]> {
  if (isSupabaseConfigured()) return sb.sbListAuditLogsAdmin(limit);
  return readLocalStore().auditLogs.slice(0, limit);
}

export async function getAdminOverviewMetrics(user: UserProfile) {
  if (isSupabaseConfigured()) return sb.sbGetAdminOverviewMetrics(user);
  const store = readLocalStore();
  const articles = hasMinimumRole(user.roleSlug, "editor")
    ? store.articles
    : store.articles.filter((a) => a.createdBy === user.id);

  const totalDownloads = store.publications.reduce((sum, p) => sum + p.downloadCount, 0);
  const pendingReviews = store.articles.filter(
    (a) => a.status === "submitted_for_review" || a.status === "under_editorial_review"
  ).length;

  return {
    publishedArticles: store.articles.filter((a) => a.status === "published").length,
    totalPublications: store.publications.filter((p) => p.status === "published").length,
    totalContributors: store.contributors.filter((c) => c.isActive).length,
    activeSubscribers: store.newsletterSubscribers.filter((s) => s.status === "active").length,
    pendingSubscribers: store.newsletterSubscribers.filter((s) => s.status === "pending_verification").length,
    totalDownloads,
    totalEnquiries: store.contactEnquiries.length,
    openEnquiries: store.contactEnquiries.filter((e) => e.status === "new" || e.status === "in_review").length,
    upcomingEvents: store.events.filter((e) => e.status === "upcoming").length,
    pendingReviews,
    recentArticles: articles
      .map((a) => hydrateArticle(a, store))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 6),
    recentAuditLogs: store.auditLogs.slice(0, 8),
  };
}

export async function getAnalyticsSummaryAdmin(): Promise<AnalyticsSummary> {
  if (isSupabaseConfigured()) return sb.sbGetAnalyticsSummaryAdmin();
  return buildAnalyticsSummary(readLocalStore().analyticsEvents);
}

export async function recordPageView(path: string, topicSlug?: string): Promise<void> {
  if (isSupabaseConfigured()) return sb.sbRecordPageView(path, topicSlug);
  mutateLocalStore((store) => {
    store.analyticsEvents.push({
      id: crypto.randomUUID(),
      eventType: "page_view",
      path,
      topicSlug,
      createdAt: new Date().toISOString(),
    });
    if (store.analyticsEvents.length > 5000) {
      store.analyticsEvents = store.analyticsEvents.slice(-4000);
    }
  });
}

// ----------------------------------------------------------------------------
// Global Search Engine (Articles, Publications, Contributors, Countries, Topics, Events)
// ----------------------------------------------------------------------------
export interface SearchResultItem {
  id: string;
  kind: "Article" | "Publication" | "Contributor" | "Country Profile" | "Research Area" | "Event";
  title: string;
  subtitle: string;
  href: string;
  category?: string;
  author?: string;
  date?: string;
  relevanceScore: number;
}

export async function globalSearch(params: {
  query: string;
  kind?: string;
  category?: string;
  author?: string;
  dateFrom?: string;
  sort?: "relevance" | "date";
}): Promise<SearchResultItem[]> {
  if (isSupabaseConfigured()) return sb.sbGlobalSearch(params);
  const q = params.query.trim().toLowerCase();
  const store = readLocalStore();

  if (q.length >= 2) {
    mutateLocalStore((draft) => {
      draft.analyticsEvents.push({
        id: crypto.randomUUID(),
        eventType: "search_query",
        searchTerm: q,
        createdAt: new Date().toISOString(),
      });
    });
  }

  const scoreMatch = (fields: Array<{ text?: string | null; weight: number }>): number => {
    if (!q) return 1;
    const terms = q.split(/\s+/).filter(Boolean);
    let total = 0;
    for (const term of terms) {
      for (const f of fields) {
        if (f.text && f.text.toLowerCase().includes(term)) {
          total += f.weight;
        }
      }
    }
    return total;
  };

  const results: SearchResultItem[] = [];

  for (const raw of store.articles.filter((a) => a.status === "published")) {
    const a = hydrateArticle(raw, store);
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

  for (const raw of store.publications.filter((p) => p.status === "published" && p.isPublic)) {
    const p = hydratePublication(raw, store);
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

  for (const c of store.contributors.filter((x) => x.isActive)) {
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

  for (const country of store.countryProfiles.filter((c) => c.status === "published")) {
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

  for (const area of store.researchAreas.filter((r) => r.isActive)) {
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

  for (const ev of store.events.filter((e) => e.status !== "draft")) {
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
  if (params.kind && params.kind !== "all") {
    filtered = filtered.filter((r) => r.kind.toLowerCase() === params.kind!.toLowerCase());
  }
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

const DEMO_ID_PREFIXES = [
  "60000000-0000-4000-8000-",
  "70000000-0000-4000-8000-",
  "80000000-0000-4000-8000-",
  "90000000-0000-4000-8000-",
  "a0000000-0000-4000-8000-",
  "b0000000-0000-4000-8000-",
  "c0000000-0000-4000-8000-",
  "d0000000-0000-4000-8000-",
];

function isDemoRecord(id: string, isDemoFlag?: boolean): boolean {
  if (isDemoFlag) return true;
  if (id === "er-1") return true;
  return DEMO_ID_PREFIXES.some((prefix) => id.startsWith(prefix));
}

export async function removeDemoContent(actor: UserProfile): Promise<{ removedCounts: Record<string, number> }> {
  if (isSupabaseConfigured()) return sb.sbRemoveDemoContent(actor);

  const removedCounts = mutateLocalStore((store) => {
    const before = {
      articles: store.articles.length,
      publications: store.publications.length,
      intelligence: store.intelligenceEntries.length,
      countries: store.countryProfiles.length,
      contributors: store.contributors.length,
      events: store.events.length,
      datasets: store.datasets.length,
      timelines: store.timelines.length,
    };

    store.articles = store.articles.filter((a) => !isDemoRecord(a.id, a.isDemonstration));
    store.publications = store.publications.filter((p) => !isDemoRecord(p.id, p.isDemonstration));
    store.intelligenceEntries = store.intelligenceEntries.filter((e) => !isDemoRecord(e.id, e.isDemonstration));
    store.countryProfiles = store.countryProfiles.filter((c) => !isDemoRecord(c.id, c.isDemonstration));
    store.contributors = store.contributors.filter((c) => !isDemoRecord(c.id, c.isDemonstration));
    store.events = store.events.filter((e) => !isDemoRecord(e.id, e.isDemonstration));
    store.datasets = store.datasets.filter((d) => !isDemoRecord(d.id, d.isDemonstration));
    store.timelines = store.timelines.filter((t) => !isDemoRecord(t.id, t.isDemonstration));
    store.editorialReviews = store.editorialReviews.filter((r) => r.id !== "er-1" && !isDemoRecord(r.articleId));
    store.siteSettings.demoContentRemoved = true;
    store.siteSettings.featuredArticleIds = store.siteSettings.featuredArticleIds.filter(
      (id) => !isDemoRecord(id)
    );

    const counts = {
      articles: before.articles - store.articles.length,
      publications: before.publications - store.publications.length,
      intelligence: before.intelligence - store.intelligenceEntries.length,
      countries: before.countries - store.countryProfiles.length,
      contributors: before.contributors - store.contributors.length,
      events: before.events - store.events.length,
      datasets: before.datasets - store.datasets.length,
      timelines: before.timelines - store.timelines.length,
    };

    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "demo_content.removed",
      resourceType: "site_settings",
      resourceId: "global",
      metadata: counts,
      createdAt: new Date().toISOString(),
    });

    return counts;
  });

  return { removedCounts };
}

export async function restoreDemoContent(actor: UserProfile): Promise<void> {
  if (isSupabaseConfigured()) return sb.sbRestoreDemoContent(actor);
  const seed = createInitialSeedData(true);

  mutateLocalStore((store) => {
    const mergeById = <T extends { id: string }>(target: T[], incoming: T[]) => {
      const existingIds = new Set(target.map((x) => x.id));
      for (const item of incoming) {
        if (!existingIds.has(item.id)) target.push(item);
      }
    };

    mergeById(store.contributors, seed.contributors);
    mergeById(store.articles, seed.articles);
    mergeById(store.publications, seed.publications);
    mergeById(store.countryProfiles, seed.countryProfiles);
    mergeById(store.intelligenceEntries, seed.intelligenceEntries);
    mergeById(store.datasets, seed.datasets);
    mergeById(store.timelines, seed.timelines);
    mergeById(store.events, seed.events);
    mergeById(store.editorialReviews, seed.editorialReviews);

    store.siteSettings.demoContentRemoved = false;
    store.siteSettings.featuredArticleIds = seed.siteSettings.featuredArticleIds;

    store.auditLogs.unshift({
      id: crypto.randomUUID(),
      actorId: actor.id,
      actorEmail: actor.email,
      actorRole: actor.roleSlug,
      action: "demo_content.restored",
      resourceType: "site_settings",
      resourceId: "global",
      metadata: {},
      createdAt: new Date().toISOString(),
    });
  });
}
