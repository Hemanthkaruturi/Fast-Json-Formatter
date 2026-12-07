// T017: repeated keys are listed as warnings; the result changes with each check (AC-6; E35).
import { expect, test } from "@playwright/test";

test("AC-6: a repeated key gives Valid plus a warning naming the key and line 1", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"id": 1, "id": 2}');
  await page.getByRole("button", { name: "Check JSON" }).click();
  const result = page.locator("#result");
  // The verdict now shows in the status bar (spec 013 FR-9, FR-11).
  await expect(page.locator(".status-verdict")).toHaveText("Valid JSON");
  await expect(result).toContainText('Warning: key "id" is repeated on line 1.');
});

test("E35: a second check shows only its own result", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill("{");
  await page.getByRole("button", { name: "Check JSON" }).click();
  await expect(page.locator("#result")).toContainText("Invalid JSON");
  await page.getByLabel("Paste JSON").fill("[1]");
  await page.getByRole("button", { name: "Check JSON" }).click();
  await expect(page.locator("#result")).toContainText("Top-level items: 1");
  await expect(page.locator("#result")).not.toContainText("Invalid JSON");
});

test("E8 scenario: the valid verdict is green, the error result is red", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill("[1]");
  await page.getByRole("button", { name: "Check JSON" }).click();
  // A valid check shows a plain note; its green verdict is in the status bar (spec 013 FR-9, FR-11).
  await expect(page.locator("#result")).toHaveClass(/note/);
  await expect(page.locator(".status-verdict")).toHaveAttribute("data-kind", "valid");
  await page.getByLabel("Paste JSON").fill("[1,]");
  await page.getByRole("button", { name: "Check JSON" }).click();
  await expect(page.locator("#result")).toHaveClass(/error/);
});
