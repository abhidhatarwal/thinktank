import { afterAll, describe, expect, it } from "vitest";
import { createInitialSeedData } from "@/lib/data/seed-data";
import {
  getPublishedArticleBySlug,
  globalSearch,
  listPublishedArticles,
  listPublicPublications,
  removeDemoContent,
  restoreDemoContent,
  subscribeToNewsletter,
} from "@/lib/services/repository";

const superAdmin = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "admin@tdd-research.local",
  fullName: "TDD Super Administrator",
  roleSlug: "super_admin" as const,
  isActive: true,
  emailVerified: true,
  createdAt: new Date().toISOString(),
};

describe("Repository Queries & Privacy Guarantees", () => {
  afterAll(async () => {
    await removeDemoContent(superAdmin);
  });

  it("boots cleanly with demo content removed by default (Coming Soon state)", () => {
    const initial = createInitialSeedData();
    expect(initial.siteSettings.demoContentRemoved).toBe(true);
    expect(initial.articles).toHaveLength(0);
    expect(initial.publications).toHaveLength(0);
    expect(initial.contributors).toHaveLength(0);
  });

  it("never returns non-published draft manuscripts in public article queries", async () => {
    await restoreDemoContent(superAdmin);
    const res = await listPublishedArticles({ limit: 50 });
    expect(res.items.length).toBeGreaterThanOrEqual(8);
    expect(res.items.every((a) => a.status === "published")).toBe(true);

    const draftLookup = await getPublishedArticleBySlug("hybrid-deterrence-maritime-grey-zone-draft");
    expect(draftLookup).toBeNull();
  });

  it("excludes restricted publications from public listings", async () => {
    await restoreDemoContent(superAdmin);
    const pubs = await listPublicPublications();
    expect(pubs.length).toBeGreaterThanOrEqual(4);
    expect(pubs.every((p) => p.isPublic && p.status === "published")).toBe(true);
  });

  it("performs multi-entity full-text search across articles, countries, and publications", async () => {
    await restoreDemoContent(superAdmin);
    const results = await globalSearch({ query: "subsea" });
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((r) => r.kind === "Article")).toBe(true);
  });

  it("detects duplicate newsletter subscriptions cleanly", async () => {
    const uniqueEmail = `test-${Date.now()}@example.org`;
    const first = await subscribeToNewsletter({
      email: uniqueEmail,
      fullName: "Unit Test Reader",
      researchInterests: ["Geopolitics"],
      consentGiven: true,
    });
    expect(first.status).toBe("created");

    const second = await subscribeToNewsletter({
      email: uniqueEmail,
      consentGiven: true,
    });
    expect(second.status).toBe("duplicate");
  });

  it("allows Super Admin to restore sample demo content and remove it cleanly", async () => {
    await restoreDemoContent(superAdmin);
    const restored = await listPublishedArticles({ limit: 50 });
    expect(restored.items.length).toBeGreaterThanOrEqual(8);

    const removed = await removeDemoContent(superAdmin);
    expect(removed.removedCounts.articles).toBeGreaterThan(0);

    const articlesAfter = await listPublishedArticles({ limit: 50 });
    expect(articlesAfter.items).toHaveLength(0);
  });
});
