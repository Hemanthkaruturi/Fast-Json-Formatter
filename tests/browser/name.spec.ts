// 010-app-name E1-E4: the page is called JSON Studio and nothing else on it changes.
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("tab title is JSON Studio (E1)", async ({ page }) => {
  await expect(page).toHaveTitle("JSON Studio");
});

test("main heading is JSON Studio with the braces icon first (E2)", async ({ page }) => {
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText("JSON Studio");
  const iconFirst = await heading.evaluate((h) =>
    h.firstElementChild?.classList.contains("brand-icon"),
  );
  expect(iconFirst).toBe(true);
});

test("old name appears nowhere (E3)", async ({ page }) => {
  const text = (await page.locator("body").innerText()) + (await page.title());
  expect(text.toLowerCase()).not.toContain("json validator");
});

test("intro line and toolbar stay the same (E4)", async ({ page }) => {
  await expect(page.locator(".title-bar .intro")).toHaveText(
    "Check, format, minify and browse JSON here. Your text stays on this device.",
  );
  for (const name of ["Check JSON", "Format JSON", "Minify JSON", "Show tree"]) {
    await expect(page.getByRole("button", { name })).toBeVisible();
  }
});
