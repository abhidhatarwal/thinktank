import { expect, test, type Page } from "@playwright/test";

async function signInAsSuperAdmin(page: Page) {
  await page.goto("/auth/login");
  await page.getByLabel("Email Address").fill("superadmin@thetdd.online");
  await page.getByLabel("Password").fill("TDD-Admin-Local-2026!");
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page).toHaveURL(/\/admin/);
}

test.describe("TDD Institutional Platform — End-to-End Verification", () => {
  test("Homepage defaults cleanly to Coming Soon, tagline has no full stop, nav order is updated, and Dispatch Registry works", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    await expect(page.getByRole("heading", { name: /THUGGEE AND DACOITY DEPARTMENT/i })).toBeVisible();
    await expect(page.locator("main").getByText("Insight Unveiled", { exact: true })).toHaveCount(1);
    await expect(page.getByText("Insight Unveiled.", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Explore Research" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Discover TDD" })).toBeVisible();

    // No top Subscribe button or homepage newsletter section
    await expect(page.locator("header").getByRole("link", { name: "Subscribe" })).toHaveCount(0);
    await expect(page.locator("#newsletter")).toHaveCount(0);

    // Top nav excludes redundant sub-categories, Dispatch Registry, and Contact, ending with About TDD
    const navLabels = await page.locator("header nav ul li a").allInnerTexts();
    expect(navLabels).not.toContain("Geopolitics");
    expect(navLabels).not.toContain("Strategic Affairs");
    expect(navLabels).not.toContain("Dispatch Registry");
    expect(navLabels).not.toContain("Contact");
    expect(navLabels.slice(-1)).toEqual(["About TDD"]);

    // Footer includes logo, title, tagline, Dispatch Registry & Contact Us buttons, and the 3 policy links (no Cookies, About TDD, or Editorial Policy column links)
    const footer = page.locator("footer");
    await expect(footer.getByRole("link", { name: "Dispatch Registry" })).toBeVisible();
    await expect(footer.getByRole("link", { name: "Contact Us", exact: true })).toBeVisible();
    await expect(footer.getByText("Insight Unveiled", { exact: true })).toBeVisible();
    await expect(footer.getByRole("link", { name: "Privacy Policy" })).toBeVisible();
    await expect(footer.getByRole("link", { name: "Terms of Use" })).toBeVisible();
    await expect(footer.getByRole("link", { name: "Disclaimer" })).toBeVisible();
    await expect(footer.getByRole("link", { name: /Cookie/i })).toHaveCount(0);
    await expect(footer.getByRole("link", { name: "Editorial Policy" })).toHaveCount(0);
    await expect(footer.getByRole("link", { name: "About TDD" })).toHaveCount(0);
    await expect(footer.getByRole("link", { name: "Editorial Portal" })).toHaveCount(0);
    await expect(footer.getByRole("link", { name: "RSS Feed" })).toHaveCount(0);

    // Sections and Coming Soon default state
    await expect(page.getByRole("heading", { name: "Featured Analysis" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Latest Intelligence & Analysis" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "TDD Perspective" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Research Areas" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Featured Publications" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Coming Soon" }).first()).toBeVisible();

    // Tagline is absent inside secondary page main headers
    await page.goto("/about");
    await expect(page.locator("main").getByText("Insight Unveiled", { exact: true })).toHaveCount(0);

    // Dispatch Registry page handles subscriptions cleanly
    await page.goto("/dispatch-registry");
    await expect(page.getByRole("heading", { name: "Dispatch Registry" })).toBeVisible();
    const nlEmail = `e2e-nl-${Date.now()}@example.org`;
    await page.getByLabel(/Email Address \*/i).fill(nlEmail);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Subscribe" }).click();
    await expect(page.getByRole("status")).toContainText(/Subscription/i);
  });

  test("Super Admin has no restore-demo button, can publish/search/archive real research, and contact desk works", async ({ page }) => {
    await signInAsSuperAdmin(page);
    await expect(page.getByRole("button", { name: /Restore Sample Demo Content/i })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Remove Sample Demo Content/i })).toHaveCount(0);

    const slug = `e2e-real-dispatch-${Date.now()}`;
    const createRes = await page.request.post("/api/articles", {
      data: {
        title: "Strategic Maritime Corridors Verification Paper",
        slug,
        abstract: "Archival verification brief assessing shipping corridor governance and regional infrastructure.",
        bodyMarkdown: "## Executive Summary\n\nPrimary archival briefing on corridor resilience.\n\n## Strategic Assessment\n\nVerified institutional brief.",
        status: "published",
        isFeatured: true,
      },
    });
    expect(createRes.status()).toBe(201);
    const created = (await createRes.json()) as { article: { id: string } };

    // Verify published article renders on homepage, reader page, and search
    await page.goto("/");
    await expect(page.getByText("Strategic Maritime Corridors Verification Paper").first()).toBeVisible();

    await page.goto(`/research/${slug}`);
    await expect(page.getByRole("heading", { name: "Strategic Maritime Corridors Verification Paper" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Table of Contents" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Chicago" })).toBeVisible();

    await page.goto(`/search?q=Corridors`);
    await expect(page.getByText("Strategic Maritime Corridors Verification Paper").first()).toBeVisible();

    // Contact desk stores real enquiry
    await page.goto("/contact");
    await page.getByLabel(/Full Name/i).fill("Playwright Researcher");
    await page.getByLabel(/Email Address/i).fill(`contact-${Date.now()}@thetdd.online`);
    await page.getByLabel(/Subject/i).fill("Academic Collaboration Inquiry");
    await page.getByLabel(/Message/i).fill("Requesting details on joint maritime infrastructure research papers.");
    await page.getByRole("button", { name: /Submit Enquiry/i }).click();
    await expect(page.getByRole("status")).toContainText(/enquiry has been recorded/i);

    // Archive test article so public showcase returns cleanly to Coming Soon state
    const archiveRes = await page.request.post(`/api/articles/${created.article.id}/workflow`, {
      data: { toStatus: "archived", notes: "Cleanup E2E verification brief" },
    });
    expect(archiveRes.status()).toBe(200);

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Coming Soon" }).first()).toBeVisible();
    await page.goto("/publications");
    await expect(page.getByRole("heading", { name: "Coming Soon" }).first()).toBeVisible();
  });

  test("Security & RBAC: Unauthorized users cannot access /admin and researchers cannot publish", async ({ page, request }) => {
    await page.context().clearCookies();
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/auth\/login/);

    const unauthSettings = await request.patch("/api/admin/settings", { data: { siteTitle: "Hacked" } });
    expect(unauthSettings.status()).toBe(401);

    await page.getByLabel("Email Address").fill("author@thetdd.online");
    await page.getByLabel("Password").fill("TDD-Researcher-Local-2026!");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/admin/);

    const pubAttempt = await page.request.post("/api/articles", {
      data: {
        title: "Unauthorized Publish Attempt",
        slug: `unauth-pub-${Date.now()}`,
        abstract: "Testing RBAC enforcement for researcher role.",
        bodyMarkdown: "## Test\n\nResearchers cannot publish directly.",
        status: "published",
      },
    });
    expect(pubAttempt.status()).toBe(403);
  });

  test("Mobile & desktop layout audit: top bar has no RSS Feed or Subscribe, no overlaps, and zero horizontal overflow", async ({ page }) => {
    const routes = [
      "/",
      "/about",
      "/research",
      "/geopolitics",
      "/strategic-affairs",
      "/publications",
      "/intelligence",
      "/contributors",
      "/events",
      "/dispatch-registry",
      "/contact",
      "/search",
      "/auth/login",
    ];

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    const header = page.locator("header");
    await expect(header.getByRole("link", { name: "RSS Feed" })).toHaveCount(0);
    await expect(header.getByRole("link", { name: "Subscribe" })).toHaveCount(0);

    const layoutMetrics = await page.evaluate(() => {
      const h = document.querySelector("header");
      if (!h) return { ok: false, reason: "missing header" };
      const logo = h.querySelector('a[aria-label="TDD Home"]')?.getBoundingClientRect();
      const signIn = h.querySelector('a[href="/auth/login"]')?.getBoundingClientRect();
      const searchBtn = h.querySelector('button[aria-label="Open global search"]')?.getBoundingClientRect();
      const menuBtn = h.querySelector('button[aria-label="Toggle navigation menu"]')?.getBoundingClientRect();

      const overlaps = (a?: DOMRect, b?: DOMRect) => {
        if (!a || !b) return false;
        return !(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1);
      };

      return {
        ok:
          !overlaps(logo, signIn) &&
          !overlaps(signIn, searchBtn) &&
          !overlaps(searchBtn, menuBtn),
      };
    });
    expect(layoutMetrics.ok).toBe(true);

    const menuBtn = page.getByRole("button", { name: "Toggle navigation menu" });
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();
    await expect(page.locator("header").getByRole("link", { name: "About TDD" }).first()).toBeVisible();
    await menuBtn.click();

    for (const route of routes) {
      await page.goto(route);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth, `Mobile overflow on ${route}`).toBeLessThanOrEqual(overflow.clientWidth);
    }

    await page.setViewportSize({ width: 1280, height: 800 });
    for (const route of routes) {
      await page.goto(route);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth, `Desktop overflow on ${route}`).toBeLessThanOrEqual(overflow.clientWidth);
    }
  });

  test("All 4 institutional staff roles access /admin with role-specific portal labels and unified vintage theme", async ({ page }) => {
    const staffAccounts = [
      { email: "superadmin@thetdd.online", pass: "TDD-Admin-Local-2026!", expectedLabel: "SUPER ADMIN", expectedPortal: "Super Admin Portal", expectedName: "TDD Super Administrator" },
      { email: "admin@thetdd.online", pass: "TDD-Administrator-2026!", expectedLabel: "ADMINISTRATOR", expectedPortal: "Admin Portal", expectedName: "TDD Institutional Administrator" },
      { email: "editor@thetdd.online", pass: "TDD-Editor-Local-2026!", expectedLabel: "EDITOR", expectedPortal: "Editor Portal", expectedName: "Senior Editorial Reviewer" },
      { email: "author@thetdd.online", pass: "TDD-Researcher-Local-2026!", expectedLabel: "AUTHOR", expectedPortal: "Author Portal", expectedName: "TDD Staff Author" },
    ];

    for (const acc of staffAccounts) {
      await page.context().clearCookies();
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto("/auth/login");
      await page.getByLabel("Email Address").fill(acc.email);
      await page.getByLabel("Password").fill(acc.pass);
      await page.getByRole("button", { name: "Sign In" }).click();
      await expect(page).toHaveURL(/\/admin/);
      await expect(page.getByRole("heading", { name: "Institutional Overview" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Operational Actions" })).toBeVisible();
      await expect(page.getByText("System Connections")).toHaveCount(0);
      await expect(page.getByText(acc.expectedPortal)).toBeVisible();
      await expect(page.getByText(`Signed in as ${acc.expectedName} (${acc.expectedLabel})`)).toBeVisible();

      if (acc.expectedLabel === "SUPER ADMIN" || acc.expectedLabel === "ADMINISTRATOR") {
        await expect(page.locator("[data-overview-section='metricsGrid']")).toBeVisible();
        await expect(page.locator("[data-overview-section='activitySummary']")).toBeVisible();
        await expect(page.getByRole("link", { name: "Configure Overview Sections" })).toBeVisible();
      } else {
        await expect(page.locator("[data-overview-section='metricsGrid']")).toHaveCount(0);
        await expect(page.locator("[data-overview-section='activitySummary']")).toHaveCount(0);
        await expect(page.getByRole("link", { name: "Configure Overview Sections" })).toHaveCount(0);
      }

      const theme = await page.evaluate(() => {
        const container = document.querySelector(".admin-ui");
        if (!container) return { bg: "", font: "", overflow: 999 };
        const style = getComputedStyle(container);
        return {
          bg: style.backgroundColor,
          font: style.fontFamily,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      expect(theme.bg).toBe("rgb(237, 231, 219)");
      expect(theme.font.toLowerCase()).toContain("courier");
      expect(theme.overflow).toBeLessThanOrEqual(0);

      // Verify public top bar shows role-specific portal button instead of Admin Console
      await page.goto("/");
      await expect(page.locator("header").getByRole("link", { name: acc.expectedPortal })).toBeVisible();
      await expect(page.locator("header").getByRole("link", { name: "Admin Console" })).toHaveCount(0);
    }
  });

  test("Administrator can add Author/Editor accounts and is blocked from Admin/SuperAdmin or Audit Logs", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/auth/login");
    await page.getByLabel("Email Address").fill("admin@thetdd.online");
    await page.getByLabel("Password").fill("TDD-Administrator-2026!");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/admin/);

    // Administrator can open Users & Permissions and add an Author account
    await page.goto("/admin/users");
    await expect(page.getByRole("heading", { name: "Users & Permissions" })).toBeVisible();
    const createAuthorRes = await page.request.post("/api/admin/users", {
      data: {
        email: `e2e-author-${Date.now()}@thetdd.online`,
        fullName: "E2E Added Author",
        roleSlug: "researcher",
        title: "Visiting Fellow",
        isActive: true,
        password: "TDD-Author-Test-2026!",
      },
    });
    expect(createAuthorRes.status()).toBe(200);

    // Administrator is blocked (403) from creating Admin or Super Admin
    const createAdminAttempt = await page.request.post("/api/admin/users", {
      data: {
        email: `e2e-priv-${Date.now()}@thetdd.online`,
        fullName: "Escalated Admin",
        roleSlug: "admin",
        isActive: true,
        password: "TDD-Admin-Test-2026!",
      },
    });
    expect(createAdminAttempt.status()).toBe(403);

    // Administrator is redirected away from Security Audit Logs
    await page.goto("/admin/audit-logs");
    await expect(page).toHaveURL(/\/admin$/);

    // Administrator can configure Author Overview & Sidebar Visibility (cannot alter Super Admin tab)
    await page.goto("/admin/settings");
    const tabList = page.getByRole("tablist", { name: "Profile visibility selector" });
    await expect(tabList.getByRole("tab", { name: "Super Admin" })).toHaveCount(0);
    await tabList.getByRole("tab", { name: "Author" }).click();
    await page.getByLabel(/Activity Summary/i).check();
    await page.getByLabel("Media Library").uncheck();
    await page.getByRole("button", { name: "Save Settings" }).click();
    await expect(page.getByRole("status")).toContainText(/visibility updated/i);

    // Verify Author now sees Activity Summary on /admin and Media Library is hidden from Author sidebar
    await page.context().clearCookies();
    await page.goto("/auth/login");
    await page.getByLabel("Email Address").fill("author@thetdd.online");
    await page.getByLabel("Password").fill("TDD-Researcher-Local-2026!");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.locator("[data-overview-section='activitySummary']")).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Admin Modules" }).getByRole("link", { name: "Media Library" })).toHaveCount(0);
  });

  test("Security hardening: rejects SVG/spoofed uploads, blocks //evil.example redirect, blocks javascript: nav href, and escapes CSV formulas", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/auth/login?redirect=//evil.example");
    await page.getByLabel("Email Address").fill("superadmin@thetdd.online");
    await page.getByLabel("Password").fill("TDD-Admin-Local-2026!");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/^http:\/\/127\.0\.0\.1:\d+\/admin$/);

    // Reject SVG upload and MIME-spoofed HTML disguised as PDF
    const svgUpload = await page.request.post("/api/upload", {
      multipart: {
        file: { name: "xss.svg", mimeType: "image/svg+xml", buffer: Buffer.from("<svg onload=alert(1)></svg>") },
      },
    });
    expect(svgUpload.status()).toBe(400);

    const spoofPdf = await page.request.post("/api/upload", {
      multipart: {
        file: { name: "fake.pdf", mimeType: "application/pdf", buffer: Buffer.from("<html><script>alert(1)</script></html>") },
      },
    });
    expect(spoofPdf.status()).toBe(400);

    // Reject javascript: navigation link
    const jsNav = await page.request.post("/api/admin/pages", {
      data: { kind: "navigation", label: "XSS Link", href: "javascript:alert(1)", location: "header", displayOrder: 99 },
    });
    expect(jsNav.status()).toBe(400);

    // Subscribe a formula-prefixed name and verify CSV export neutralizes '='
    const nlRes = await page.request.post("/api/newsletter/subscribe", {
      data: { email: `csv-sec-${Date.now()}@thetdd.online`, fullName: "=2+2", researchInterests: [], consentGiven: true },
    });
    expect(nlRes.status()).toBe(201);
    const csvRes = await page.request.get("/api/newsletter/export");
    expect(csvRes.status()).toBe(200);
    expect(csvRes.headers()["x-content-type-options"]).toBe("nosniff");
    const csvBody = await csvRes.text();
    expect(csvBody).toContain(`"'=2+2"`);
  });
});
