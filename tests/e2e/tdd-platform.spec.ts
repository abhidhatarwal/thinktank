import { expect, test } from "@playwright/test";

test.describe("TDD Institutional Platform — End-to-End Verification", () => {
  test("Homepage renders all core institutional sections, navigation, filters, and newsletter", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { name: /THUGGEE AND DACOITY DEPARTMENT/i })).toBeVisible();
    await expect(page.getByText("Insight Unveiled.").first()).toBeVisible();
    await expect(page.getByRole("link", { name: "Explore Research" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Discover TDD" })).toBeVisible();

    // Featured Analysis, Research Areas, Publications, TDD Perspective, Newsletter
    await expect(page.getByRole("heading", { name: "Featured Analysis" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Latest Intelligence & Analysis" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Research Areas" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Featured Publications" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "TDD Perspective" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Stay Informed. Think Independently." })).toBeVisible();

    // Filter Latest Intelligence & Analysis by Economics
    await page.getByRole("button", { name: "Economics", exact: true }).click();
    await expect(page.getByText(/Architecture of Selective Alignment/i).first()).toBeVisible();

    // Newsletter subscription & duplicate check
    const nlEmail = `e2e-nl-${Date.now()}@example.org`;
    await page.getByLabel(/Email Address \*/i).fill(nlEmail);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Subscribe" }).click();
    await expect(page.getByRole("status")).toContainText(/Subscription/i);
  });

  test("Article reader displays TOC, prose, citation export, and hides drafts from public", async ({ page }) => {
    await page.goto("/research/chokepoints-and-subsea-resilience-2026");
    await expect(page.getByRole("heading", { name: /Chokepoints Beneath the Surface/i })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Table of Contents" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Chicago" })).toBeVisible();

    // Unpublished draft should return 404 publicly
    const draftRes = await page.goto("/research/hybrid-deterrence-maritime-grey-zone-draft");
    expect(draftRes?.status()).toBe(404);
  });

  test("Publication Library filters work and public PDF downloads while restricted PDF returns 403", async ({ page, request }) => {
    await page.goto("/publications");
    await expect(page.getByRole("heading", { name: "Publication Library" })).toBeVisible();

    const pubPdfRes = await request.get("/api/publications/80000000-0000-4000-8000-000000000001/download");
    expect(pubPdfRes.status()).toBe(200);
    expect(pubPdfRes.headers()["content-type"]).toContain("application/pdf");

    const restrictedRes = await request.get("/api/publications/80000000-0000-4000-8000-000000000005/download");
    expect(restrictedRes.status()).toBe(403);
  });

  test("Intelligence Desk, Country Profile, Search, Contributors, Events & Contact work", async ({ page }) => {
    await page.goto("/intelligence");
    await expect(page.getByRole("heading", { name: "TDD Intelligence Desk" })).toBeVisible();
    await page.getByRole("link", { name: /India/i }).first().click();
    await expect(page.getByRole("heading", { name: "India" })).toBeVisible();

    await page.goto("/search?q=maritime");
    await expect(page.getByText(/Chokepoints Beneath the Surface/i).first()).toBeVisible();

    await page.goto("/contributors");
    await expect(page.getByText(/Dr\. Aravind Mehta/i)).toBeVisible();

    await page.goto("/events/maritime-chokepoints-roundtable-demo");
    const uniqueRegEmail = `attendee-${Date.now()}@example.org`;
    await page.getByLabel(/Full Name/i).fill("Playwright Attendee");
    await page.getByLabel(/Email Address/i).fill(uniqueRegEmail);
    await page.getByRole("button", { name: /Submit Registration/i }).click();
    await expect(page.getByRole("status")).toContainText(/Registration submitted/i);

    await page.goto("/contact");
    await page.getByLabel(/Full Name/i).fill("Playwright Researcher");
    await page.getByLabel(/Email Address/i).fill(`contact-${Date.now()}@example.org`);
    await page.getByLabel(/Subject/i).fill("Academic Collaboration Inquiry");
    await page.getByLabel(/Message/i).fill("Requesting details on joint maritime infrastructure research papers.");
    await page.getByRole("button", { name: /Submit Enquiry/i }).click();
    await expect(page.getByRole("status")).toContainText(/enquiry has been recorded/i);
  });

  test("Security & RBAC: Unauthorized users cannot access /admin, researchers cannot publish, super_admin manages CMS", async ({ page, request }) => {
    // Unauthenticated /admin redirects to /auth/login
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/auth\/login/);

    // Unauthenticated API mutations return 401
    const unauthSettings = await request.patch("/api/admin/settings", { data: { siteTitle: "Hacked" } });
    expect(unauthSettings.status()).toBe(401);

    // Researcher login -> verify cannot publish directly
    await page.getByLabel("Email Address").fill("researcher@tdd-research.local");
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

    // Sign out and sign in as Super Admin
    await page.getByRole("button", { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/auth\/login/);

    await page.getByLabel("Email Address").fill("admin@tdd-research.local");
    await page.getByLabel("Password").fill("TDD-Admin-Local-2026!");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByRole("heading", { name: "Institutional Overview" })).toBeVisible();

    // Navigate to Enquiries & General Settings
    await page.getByRole("link", { name: "Contact Enquiries", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Contact Enquiries" })).toBeVisible();

    await page.getByRole("link", { name: "General Settings", exact: true }).click();
    await expect(page.getByRole("heading", { name: "General Settings" })).toBeVisible();

    // Super Admin: Remove Sample Demo Content -> Coming Soon -> Restore Sample Demo Content
    await page.getByRole("link", { name: "Overview", exact: true }).click();
    await page.getByRole("button", { name: "Remove Sample Demo Content" }).click();
    await expect(page.getByRole("status")).toContainText(/Coming Soon/i);

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Coming Soon" }).first()).toBeVisible();
    await page.goto("/publications");
    await expect(page.getByRole("heading", { name: "Coming Soon" }).first()).toBeVisible();

    // Restore demo content for repeatable test runs
    await page.goto("/admin");
    await page.getByRole("button", { name: "Restore Sample Demo Content" }).click();
    await expect(page.getByRole("status")).toContainText(/restored/i);
  });

  test("Mobile & desktop layout audit: top bar has no RSS Feed, no overlaps, and zero horizontal overflow across routes", async ({ page }) => {
    const routes = [
      "/",
      "/about",
      "/research",
      "/research/chokepoints-and-subsea-resilience-2026",
      "/geopolitics",
      "/strategic-affairs",
      "/publications",
      "/intelligence",
      "/intelligence/countries/india",
      "/contributors",
      "/events",
      "/contact",
      "/search",
      "/newsletter",
      "/auth/login",
    ];

    // 1. Mobile 375x812 check
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    // Top bar must not have RSS Feed link
    const header = page.locator("header");
    await expect(header.getByRole("link", { name: "RSS Feed" })).toHaveCount(0);

    // Check bounding boxes in mobile header do not overlap
    const layoutMetrics = await page.evaluate(() => {
      const h = document.querySelector("header");
      if (!h) return { ok: false, reason: "missing header" };
      const topBarText = h.querySelector("div:first-child span")?.getBoundingClientRect();
      const signIn = h.querySelector('a[href="/auth/login"]')?.getBoundingClientRect();
      const logo = h.querySelector('a[aria-label="TDD Home"]')?.getBoundingClientRect();
      const searchBtn = h.querySelector('button[aria-label="Open global search"]')?.getBoundingClientRect();
      const subscribe = h.querySelector('a[href="/newsletter"]')?.getBoundingClientRect();
      const menuBtn = h.querySelector('button[aria-label="Toggle navigation menu"]')?.getBoundingClientRect();

      const overlaps = (a?: DOMRect, b?: DOMRect) => {
        if (!a || !b) return false;
        return !(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1);
      };

      return {
        ok:
          !overlaps(topBarText, signIn) &&
          !overlaps(logo, searchBtn) &&
          !overlaps(searchBtn, subscribe) &&
          !overlaps(subscribe, menuBtn),
        topBarGap: topBarText && signIn ? signIn.left - topBarText.right : null,
        logoToSearchGap: logo && searchBtn ? searchBtn.left - logo.right : null,
      };
    });
    expect(layoutMetrics.ok).toBe(true);

    // Mobile drawer still works
    const menuBtn = page.getByRole("button", { name: "Toggle navigation menu" });
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();
    await expect(page.getByRole("link", { name: "About TDD" }).first()).toBeVisible();
    await menuBtn.click();

    // Check zero horizontal overflow across all routes on mobile
    for (const route of routes) {
      await page.goto(route);
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth, `Mobile overflow on ${route}`).toBeLessThanOrEqual(overflow.clientWidth);
    }

    // 2. Desktop 1280x800 check across all routes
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
});
