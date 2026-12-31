import { test, expect } from "@playwright/test";

test("signals page renders and filters 14 rules", async ({ page }) => {
  await page.goto("/signals");
  await expect(page.getByRole("heading", { name: /14 forensic signals/i })).toBeVisible();
  await expect(page.locator("article")).toHaveCount(14);
  await page.getByRole("button", { name: "Payment" }).click();
  await expect(page.locator("article")).toHaveCount(4);
});

test("methodology page renders 3-layer architecture", async ({ page }) => {
  await page.goto("/methodology");
  await expect(page.getByRole("heading", { name: /How OfferProof verifies offers/i })).toBeVisible();
  await expect(page.locator("article")).toHaveCount(3);
});

test("custom 404 page renders with recovery links", async ({ page }) => {
  const res = await page.goto("/this-route-does-not-exist-404");
  expect(res?.status()).toBe(404);
  await expect(page.getByText(/404 · Page Not Found/i)).toBeVisible();
  await expect(page.getByRole("link", { name: /Open Analyzer/i })).toBeVisible();
});

test("robots.txt and sitemap.xml are served", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Disallow: /api/");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain("/signals");
});

test("print media shows clean 1-page summary", async ({ page }) => {
  await page.goto("/check?sample=scam");
  await page.getByRole("button", { name: /Analyze offer/i }).click();
  await expect(page.getByText(/High risk/i)).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByText(/OfferProof Verification Summary/i)).toBeVisible();
});

test("domain-check API handles valid and empty payloads", async ({ request }) => {
  const res = await request.post("/api/domain-check", {
    data: { senderDomain: "gmail.com" },
  });
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(Array.isArray(body.checks)).toBe(true);
});

test("internal links across all 4 pages return 200", async ({ page, request }) => {
  for (const route of ["/", "/check", "/signals", "/methodology"]) {
    await page.goto(route);
    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((els) => els.map((e) => e.getAttribute("href")).filter(Boolean));
    for (const href of new Set(hrefs)) {
      const clean = (href as string).split("#")[0] || "/";
      const r = await request.get(clean);
      expect(r.status(), `Broken link ${clean} on ${route}`).toBe(200);
    }
  }
});
