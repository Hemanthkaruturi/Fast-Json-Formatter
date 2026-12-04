// T014: the page loads, has its controls, and logs no errors.
import { expect, test } from "@playwright/test";

test("page loads with input, file picker and result panel, and no console errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "JSON validator" })).toBeVisible();
  await expect(page.getByLabel("Paste JSON")).toBeVisible();
  await expect(page.locator("#file-input")).toHaveCount(1);
  await expect(page.locator("#result")).toHaveCount(1);
  expect(errors).toEqual([]);
});
