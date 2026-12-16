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
    await expect(page.getByText("Insight Unveiled", { exact: true })).toHaveCount(1);
    await expect(page.getByText("Insight Unveiled.", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Explore Research" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Discover TDD" })).toBeVisible();

    // No top Subscribe button or homepage newsletter section
    await expect(page.locator("header").getByRole("link", { name: "Subscribe" })).toHaveCount(0);
    await expect(page.locator("#newsletter")).toHaveCount(0);

    // Nav ends with About TDD (3rd last), Dispatch Registry (2nd last), Contact (last)
    const navLabels = await page.locator("header nav ul li a").allInnerTexts();
    expect(navLabels.slice(-3)).toEqual(["About TDD", "Dispatch Registry", "Contact"]);

    // Sections and Coming Soon default state
    await expect(page.getByRole("heading", { name: "Featured Analysis" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Latest Intelligence & Analysis" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "TDD Perspective" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Research Areas" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Featured Publications" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Coming Soon" }).first()).toBeVisible();

    // Tagline is absent on secondary pages
    await page.goto("/about");
    await expect(page.getByText("Insight Unveiled", { exact: true })).toHaveCount(0);

    // Dispatch Registry page handles subscriptions cleanly
    await page.goto("/dispatch-registry");
    await expect(page.getByRole("heading", { name: "Dispatch Registry" })).toBeVisible();
    const nlEmail = `e2e-nl-${Date.now()}@example.org`;
    await page.getByLabel(/Email Address \*/i).fill(nlEmail);
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Subscribe" }).click();
    await expect(page.getByRole("status")).toContainText(/Subscription/i);
  });

  test("Super Admin can restore sample content, test full flows cleanly, and remove demo back to Coming Soon", async ({ page, request }) => {
    await signInAsSuperAdmin(page);
    const restoreBtn = page.getByRole("button", { name: "Restore Sample Demo Content" });
    if (await restoreBtn.isVisible()) {
      await restoreBtn.click();
      await expect(page.getByRole("status")).toContainText(/restored/i);
    }

    // Category filtering on homepage
    await page.goto("/");
    await page.getByRole("button", { name: "Economics", exact: true }).click();
    await expect(page.getByText(/Architecture of Selective Alignment/i).first()).toBeVisible();

    // Article reader TOC & draft 404 check
    await page.goto("/research/chokepoints-and-subsea-resilience-2026");
    await expect(page.getByRole("heading", { name: /Chokepoints Beneath the Surface/i })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Table of Contents" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Chicago" })).toBeVisible();

    const draftRes = await page.goto("/research/hybrid-deterrence-maritime-grey-zone-draft");
    expect(draftRes?.status()).toBe(404);

    // Publication library PDF & restricted 403 check
    await page.goto("/publications");
    await expect(page.getByRole("heading", { name: "Publication Library" })).toBeVisible();
    const pubPdfRes = await request.get("/api/publications/80000000-0000-4000-8000-000000000001/download");
    expect(pubPdfRes.status()).toBe(200);
    expect(pubPdfRes.headers()["content-type"]).toContain("application/pdf");

    const restrictedRes = await request.get("/api/publications/80000000-0000-4000-8000-000000000005/download");
    expect(restrictedRes.status()).toBe(403);

    // Intelligence Desk, Country Profile, Search, Contributors, Events & Contact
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

    // Remove demo content back to clean Coming Soon state
    await page.goto("/admin");
    await page.getByRole("button", { name: "Remove Sample Demo Content" }).click();
    await expect(page.getByRole("status")).toContainText(/Coming Soon/i);

    await page.goto("/publications");
    await expect(page.getByRole("heading", { name: "Coming Soon" }).first()).toBeVisible();
  });

  test("Security & RBAC: Unauthorized users cannot access /admin and researchers cannot publish", async ({ page, request }) => {
    await page.context().clearCookies();
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/auth\/login/);

    const unauthSettings = await request.patch("/api/admin/settings", { data: { siteTitle: "Hacked" } });
    expect(unauthSettings.status()).toBe(401);

    await page.getByLabel("Email Address").fill("researcher@thetdd.online");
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
    await expect(page.getByRole("link", { name: "Dispatch Registry" }).first()).toBeVisible();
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

  test("All 4 institutional staff roles access /admin with unified vintage theme and typography", async ({ page }) => {
    const staffAccounts = [
      { email: "superadmin@thetdd.online", pass: "TDD-Admin-Local-2026!", expectedLabel: "SUPER ADMIN", expectedName: "TDD Super Administrator" },
      { email: "admin@thetdd.online", pass: "TDD-Administrator-2026!", expectedLabel: "ADMIN", expectedName: "TDD Institutional Administrator" },
      { email: "editor@thetdd.online", pass: "TDD-Editor-Local-2026!", expectedLabel: "EDITOR", expectedName: "Senior Editorial Reviewer" },
      { email: "researcher@thetdd.online", pass: "TDD-Researcher-Local-2026!", expectedLabel: "RESEARCHER", expectedName: "Research Fellow (Author Role)" },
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
      await expect(page.getByText(`Signed in as ${acc.expectedName} (${acc.expectedLabel})`)).toBeVisible();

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
      expect(theme.bg).toBe("rgb(246, 241, 227)");
      expect(theme.font.toLowerCase()).toContain("courier");
      expect(theme.overflow).toBeLessThanOrEqual(0);
    }
  });
});
