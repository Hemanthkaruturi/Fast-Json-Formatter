// T018: keyboard use and visible focus (AC-9; NFR-3). Contrast ratios are recorded in style.css.
import { expect, test } from "@playwright/test";

test("AC-9: every control can be reached with Tab and shows a focus outline", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Light" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Dark" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Paste JSON")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#file-input")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Check JSON" })).toBeFocused();

  const outline = await page
    .getByRole("button", { name: "Check JSON" })
    .evaluate((el) => getComputedStyle(el, ":focus-visible").outlineStyle);
  expect(outline).not.toBe("none");
});

test("AC-9: Enter on the check button shows the result", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill("[1, 2]");
  await page.getByRole("button", { name: "Check JSON" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#result")).toContainText("Top-level items: 2");
});
