// T018: keyboard use and visible focus (AC-9; NFR-3). Contrast ratios are recorded in style.css.
import { expect, test } from "@playwright/test";

test("AC-9: every control can be reached with Tab and shows a focus outline", async ({ page }) => {
  await page.goto("/");
  // Toolbar first, actions in order, then the input panel (spec 007 FR-2, spec 008 FR-10).
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Check JSON" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Format JSON" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "2 spaces" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Minify JSON" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Show tree" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Light" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Dark" })).toBeFocused();
  // The file button sits in the input panel header since spec 008 FR-10.
  await page.keyboard.press("Tab");
  await expect(page.locator("#file-input")).toBeFocused();
  // Then the panel's full-screen button (spec 011 FR-1).
  await page.keyboard.press("Tab");
  await expect(page.locator("#input-panel .full-screen-button")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Paste JSON")).toBeFocused();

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
