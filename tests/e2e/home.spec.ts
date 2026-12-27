import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("shows the headline and the project in focus", async ({ page }) => {
  await expect(page).toHaveTitle(/Thorsten Rinne/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Software, die ich gebaut habe.",
  );
  await expect(page.getByRole("region", { name: "Projekt im Fokus" })).toBeVisible();
});

test("filters projects and switches to the list", async ({ page }) => {
  const cards = page.getByTestId("project-cards").getByRole("article");
  const total = await cards.count();
  expect(total).toBeGreaterThan(0);

  const filters = page.getByRole("group", { name: "Nach Kategorie filtern" }).getByRole("button");
  await filters.nth(1).click();
  await expect(filters.nth(1)).toHaveAttribute("aria-pressed", "true");
  expect(await cards.count()).toBeLessThanOrEqual(total);

  await filters.first().click();
  await page.getByRole("button", { name: "Liste" }).click();
  await expect(page.getByTestId("project-list").getByRole("article")).toHaveCount(total);
  await expect(page.getByTestId("project-cards")).toHaveCount(0);
});

test("every project links to its repository", async ({ page }) => {
  const links = page.getByTestId("project-cards").getByRole("link", { name: /^Repository von / });
  const hrefs = await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute("href")));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) expect(href).toMatch(/^https:\/\/github\.com\/[^/]+\/[^/]+$/);
});

test("has no horizontal overflow", async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("passes the automatic accessibility checks", async ({ page }) => {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(results.violations.map((violation) => `${violation.id}: ${violation.help}`)).toEqual([]);
});
