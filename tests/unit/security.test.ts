import { describe, expect, it } from "vitest";
import {
  buildCitations,
  canActorAssignRole,
  canTransitionArticleStatus,
  extractTocFromMarkdown,
  hashPassword,
  hasMinimumRole,
  renderSafeMarkdownHtml,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/security";

describe("Security, RBAC & Editorial Workflow", () => {
  it("enforces role hierarchy accurately", () => {
    expect(hasMinimumRole("super_admin", "admin")).toBe(true);
    expect(hasMinimumRole("admin", "super_admin")).toBe(false);
    expect(hasMinimumRole("editor", "researcher")).toBe(true);
    expect(hasMinimumRole("researcher", "editor")).toBe(false);
    expect(hasMinimumRole("subscriber", "researcher")).toBe(false);
    expect(canActorAssignRole("super_admin", "super_admin")).toBe(true);
    expect(canActorAssignRole("super_admin", "admin")).toBe(true);
    expect(canActorAssignRole("admin", "editor")).toBe(true);
    expect(canActorAssignRole("admin", "researcher")).toBe(true);
    expect(canActorAssignRole("admin", "subscriber")).toBe(true);
    expect(canActorAssignRole("admin", "admin")).toBe(false);
    expect(canActorAssignRole("admin", "super_admin")).toBe(false);
    expect(canActorAssignRole("editor", "researcher")).toBe(false);
  });

  it("prevents researchers from publishing directly while allowing draft submission", () => {
    expect(canTransitionArticleStatus("researcher", "draft", "submitted_for_review").allowed).toBe(true);
    expect(canTransitionArticleStatus("researcher", "draft", "published").allowed).toBe(false);
    expect(canTransitionArticleStatus("editor", "submitted_for_review", "published").allowed).toBe(true);
    expect(canTransitionArticleStatus("subscriber", "draft", "submitted_for_review").allowed).toBe(false);
  });

  it("hashes and verifies scrypt passwords safely", () => {
    const hash = hashPassword("TDD-Strong-Pass-2026!");
    expect(verifyPassword("TDD-Strong-Pass-2026!", hash)).toBe(true);
    expect(verifyPassword("Wrong-Password", hash)).toBe(false);
  });

  it("signs and verifies HMAC session tokens and rejects tampering", () => {
    const token = signSessionToken({
      userId: "u-1",
      email: "editor@thetdd.online",
      roleSlug: "editor",
    });
    const decoded = verifySessionToken(token);
    expect(decoded?.userId).toBe("u-1");
    expect(decoded?.roleSlug).toBe("editor");

    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(verifySessionToken(tampered)).toBeNull();
  });

  it("sanitizes unsafe HTML/script injection in Markdown and extracts TOC", () => {
    const md = `## First Heading\n\nSafe paragraph.\n\n<script>alert('xss')</script>\n\n### Subheading`;
    const toc = extractTocFromMarkdown(md);
    expect(toc).toHaveLength(2);
    expect(toc[0].id).toBe("first-heading");
    const html = renderSafeMarkdownHtml(md);
    expect(html).not.toContain("<script>");
    expect(html).toContain('<h2 id="first-heading">First Heading</h2>');
  });

  it("builds APA, Chicago, and MLA citations", () => {
    const c = buildCitations({
      authorName: "Dr. Aravind Mehta [Demonstration Profile]",
      title: "Maritime Corridors",
      year: 2026,
      doi: "10.5555/tdd.1",
    });
    expect(c.apa).toContain("Dr. Aravind Mehta (2026). Maritime Corridors.");
    expect(c.chicago).toContain('"Maritime Corridors."');
    expect(c.mla).toContain("2026.");
  });
});
