import { expect, test } from "@playwright/test";
import { PUBLIC_PAGES } from "../src/components/publicPages";

test.describe("public work story", () => {
  test("a concise homepage shows concrete exhibits for each decision", async ({ page }) => {
    await page.goto("/");
    const words=(await page.locator("main").innerText()).trim().split(/\s+/);
    expect(words.length).toBeLessThan(275);
    const cards=page.locator(".fw-chapter");
    await expect(cards).toHaveCount(3);
    for (const [i,text] of ["Unconfirmed","Delivery calendar","missed commitments"].entries()) {
      await cards.nth(i).evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY-innerHeight*.35));
      const sheet=await page.locator(".fw-record").isVisible()?page.locator(".fw-record"):cards.nth(i);
      await expect(sheet).toContainText(text);
      await expect(sheet.locator(".fw-customer-request")).toContainText("Can we go live by Friday?");
      if (i===1) {
        await sheet.locator("summary").filter({hasText:"Delivery calendar"}).click();
        await expect(sheet.getByText("Friday: fully booked. Monday: launch slot open.")).toBeVisible();
      }
    }
  });
  test("engagement diagrams lead to detailed guides", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".fw-offers a svg")).toHaveCount(3);
    await expect(page.locator("#agent-implementation a img")).toHaveCount(4);
  });
  test("every destination has its own heading, working assets and a fitting layout", async ({ page }) => {
    for (const route of PUBLIC_PAGES) {
      await test.step(route.path, async () => {
        expect((await page.goto(route.path))?.status()).toBe(200);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(route.title);
        await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", "https://www.kaisersol.com" + route.path);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      });
    }
  });

  test("hands the file to the actual workflow explorer and lets the visitor inspect a decision", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("button", { name: /Scroll motion/ })).toHaveCount(0);
    await expect(page.locator("#first-conversation").getByRole("link", {name:"Book a consultation"})).toBeVisible();
    await page.goto("/resources/example-assessment#workflow-explorer");
    await expect(page).toHaveURL(/example-assessment#workflow-explorer$/);
    await expect(page.locator("#workflow-explorer")).toBeInViewport();
    await expect(page.getByRole("button", { name: "Step 1: Receive a claim" })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Step 4: Examiner decision" }).click();
    await expect(page.locator(".landing-step-detail")).toContainText("Payment authorization");
    await page.goto("/#engagements");
    await page.locator("main a[href='/consulting/adoption']").first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Help the team use AI after launch.");
  });

  test("opens a shareable decision brief without a form or client script", async ({ browser, baseURL }) => {
    const page = await browser.newPage({ baseURL, javaScriptEnabled:false });
    try {
      await page.goto("/briefs/claim-intake.html");
      await expect(page).toHaveURL(/\/briefs\/claim-intake\.html$/);
      await expect(page.getByRole("heading", {level:1})).toHaveText("Should we fund an AI pilot for claims intake?");
      await expect(page.locator("main")).toContainText("fund measurement first, not software");
      await expect(page.locator("main")).toContainText("Released capacity is not cash savings");
      await page.getByRole("link", { name:"Discuss a workflow with Kaisersol" }).click();
      await expect(page.locator("#first-conversation")).toBeInViewport();
    } finally { await page.close(); }
  });
});
