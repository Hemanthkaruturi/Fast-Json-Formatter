// T015: pasted text is checked and shown (AC-1 paste, AC-2, AC-3, AC-4, AC-10; E10).
import { expect, test } from "@playwright/test";

async function check(page, text: string) {
  await page.getByLabel("Paste JSON").fill(text);
  await page.getByRole("button", { name: "Check JSON" }).click();
}

test("AC-2: trailing comma in an object gives line 1, column 9", async ({ page }) => {
  await page.goto("/");
  await check(page, '{"a": 1,}');
  await expect(page.locator("#result")).toContainText("Line 1, column 9");
});

test("AC-3 and AC-10: an array of three shows Valid with 3 items", async ({ page }) => {
  await page.goto("/");
  await check(page, "[1, 2, 3]");
  // The verdict now shows in the status bar (spec 013 FR-9, FR-11).
  await expect(page.locator(".status-verdict")).toHaveText("Valid JSON");
  await expect(page.locator("#result")).toContainText("Top-level items: 3");
});

test("AC-4: empty input shows Empty input", async ({ page }) => {
  await page.goto("/");
  await check(page, "");
  await expect(page.locator("#result")).toContainText("Empty input");
});

test("E36 scenario: whitespace-only input is also Empty input", async ({ page }) => {
  await page.goto("/");
  await check(page, "   \n\t ");
  await expect(page.locator("#result")).toContainText("Empty input");
});
