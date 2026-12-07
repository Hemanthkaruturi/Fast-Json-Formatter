// 010-app-name E1-E4: the page is called JSON Studio and nothing else on it changes.
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("tab title is JSON Studio (E1)", async ({ page }) => {
  await expect(page).toHaveTitle("JSON Studio");
});

// The braces icon and text became the app logo, named JSON Studio (spec 013 FR-15).
test("main heading is JSON Studio, shown as the app logo (E2)", async ({ page }) => {
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveAccessibleName("JSON Studio");
  const logoFirst = await heading.evaluate((h) =>
    h.firstElementChild?.classList.contains("brand-logo"),
  );
  expect(logoFirst).toBe(true);
});

test("old name appears nowhere (E3)", async ({ page }) => {
  const text = (await page.locator("body").innerText()) + (await page.title());
  expect(text.toLowerCase()).not.toContain("json validator");
});

// The intro line became the status bar's privacy note (spec 013 FR-9).
test("privacy note and toolbar stay the same (E4)", async ({ page }) => {
  await expect(page.locator("footer .status-privacy")).toHaveText("Stays on this device");
  for (const name of ["Check JSON", "Format JSON", "Minify JSON", "Show tree"]) {
    await expect(page.getByRole("button", { name })).toBeVisible();
  }
});
