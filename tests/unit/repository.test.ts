import { describe, expect, it } from "vitest";
import {
  getPublishedArticleBySlug,
  globalSearch,
  listPublishedArticles,
  listPublicPublications,
  subscribeToNewsletter,
} from "@/lib/services/repository";

describe("Repository Queries & Privacy Guarantees", () => {
  it("never returns non-published draft manuscripts in public article queries", async () => {
    const res = await listPublishedArticles({ limit: 50 });
    expect(res.items.length).toBeGreaterThanOrEqual(8);
    expect(res.items.every((a) => a.status === "published")).toBe(true);

    const draftLookup = await getPublishedArticleBySlug("hybrid-deterrence-maritime-grey-zone-draft");
    expect(draftLookup).toBeNull();
  });

  it("excludes restricted publications from public listings", async () => {
    const pubs = await listPublicPublications();
    expect(pubs.length).toBeGreaterThanOrEqual(4);
    expect(pubs.every((p) => p.isPublic && p.status === "published")).toBe(true);
  });

  it("performs multi-entity full-text search across articles, countries, and publications", async () => {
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
});
