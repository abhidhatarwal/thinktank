import { describe, expect, it } from "vitest";
import { getRolePortalVisibility, normalizePortalVisibility } from "@/lib/portal-visibility";
import {
  buildCitations,
  canActorAssignRole,
  canTransitionArticleStatus,
  checkRateLimitAsync,
  escapeCsvCell,
  extractTocFromMarkdown,
  hashPassword,
  hasMinimumRole,
  isSafeHttpOrRelativeUrl,
  renderSafeMarkdownHtml,
  safeJsonLdStringify,
  sanitizeContentDispositionFilename,
  sanitizeInternalRedirectPath,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  verifyUploadedBinarySignature,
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

    const numbered = renderSafeMarkdownHtml("8. Availability of Services\n\n9. Limitation of Liability");
    expect(numbered).toContain('<ol start="8">');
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

  it("blocks SVG and MIME-spoofed uploads while accepting valid binary signatures", () => {
    expect(verifyUploadedBinarySignature("application/pdf", Buffer.from("%PDF-1.7\n"))).toBe(true);
    expect(verifyUploadedBinarySignature("application/pdf", Buffer.from("<script>alert(1)</script>"))).toBe(false);
    expect(verifyUploadedBinarySignature("image/png", Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe(true);
    expect(verifyUploadedBinarySignature("image/png", Buffer.from("<svg onload=alert(1)>"))).toBe(false);
    expect(verifyUploadedBinarySignature("image/svg+xml", Buffer.from("<svg></svg>"))).toBe(false);
  });

  it("blocks open redirects, unsafe javascript: URLs, CSV formula injection, and JSON-LD tag breakouts", () => {
    expect(sanitizeInternalRedirectPath("/admin/articles")).toBe("/admin/articles");
    expect(sanitizeInternalRedirectPath("//evil.example", "/admin")).toBe("/admin");
    expect(sanitizeInternalRedirectPath("/\\evil.example", "/admin")).toBe("/admin");
    expect(sanitizeInternalRedirectPath("https://evil.example", "/admin")).toBe("/admin");

    expect(isSafeHttpOrRelativeUrl("/research/test")).toBe(true);
    expect(isSafeHttpOrRelativeUrl("https://www.thetdd.online/paper.pdf")).toBe(true);
    expect(isSafeHttpOrRelativeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpOrRelativeUrl("data:text/html,<script>")).toBe(false);

    expect(escapeCsvCell("=CMD('calc')")).toBe(`"'=CMD('calc')"`);
    expect(escapeCsvCell("+1+1")).toBe(`"'+1+1"`);
    expect(escapeCsvCell("@SUM(A1)")).toBe(`"'@SUM(A1)"`);
    expect(escapeCsvCell("Normal Reader")).toBe(`"Normal Reader"`);

    expect(sanitizeContentDispositionFilename('../../evil"\r\n.pdf')).toBe("evil___.pdf");
    expect(safeJsonLdStringify({ title: "</script><script>alert(1)" })).not.toContain("</script>");
  });

  it("enforces checkRateLimitAsync threshold safely in fallback mode", async () => {
    const key = `unit_rl_test_${Date.now()}`;
    expect((await checkRateLimitAsync(key, 2, 60_000)).allowed).toBe(true);
    expect((await checkRateLimitAsync(key, 2, 60_000)).allowed).toBe(true);
    expect((await checkRateLimitAsync(key, 2, 60_000)).allowed).toBe(false);
  });

  it("applies role-scoped portal visibility defaults and sanitizes hidden pages", () => {
    expect(getRolePortalVisibility("super_admin").overviewSections).toEqual({
      metricsGrid: true,
      recentManuscripts: true,
      operationalActions: true,
      activitySummary: true,
    });
    expect(getRolePortalVisibility("admin").overviewSections.activitySummary).toBe(true);
    expect(getRolePortalVisibility("editor").overviewSections.metricsGrid).toBe(false);
    expect(getRolePortalVisibility("editor").overviewSections.activitySummary).toBe(false);
    expect(getRolePortalVisibility("researcher").overviewSections.recentManuscripts).toBe(true);
    expect(getRolePortalVisibility("researcher").overviewSections.activitySummary).toBe(false);

    const sanitized = normalizePortalVisibility({
      researcher: {
        overviewSections: { activitySummary: true },
        hiddenPages: ["/admin", "/admin/audit-logs", "/admin/media"],
      },
    });
    expect(sanitized.researcher.overviewSections.activitySummary).toBe(true);
    expect(sanitized.researcher.hiddenPages).toEqual(["/admin/media"]);
  });
});
