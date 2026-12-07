// Formatting in the page (spec 002). E14 to E18, E20, E21, E26, E27 in specs/002-format-json/evals.md.
import { mkdtempSync, openSync, closeSync, ftruncateSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

async function formatText(page: Page, text: string) {
  await page.getByLabel("Paste JSON").fill(text);
  await page.getByRole("button", { name: "Format JSON" }).click();
}

const outputBox = (page: Page) => page.getByLabel("Formatted JSON");

test("E14 (AC-1): the default indent is 2 spaces and the output is indented", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("combobox", { name: "Indent" })).toHaveValue("2");
  await formatText(page, '{"a":1}');
  await expect(outputBox(page)).toHaveValue('{\n  "a": 1\n}');
});

test("E15 (AC-2): 4 spaces and tab are used when chosen", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "Indent" }).selectOption({ label: "4 spaces" });
  await formatText(page, '{"a":1}');
  await expect(outputBox(page)).toHaveValue('{\n    "a": 1\n}');
  await page.getByRole("combobox", { name: "Indent" }).selectOption({ label: "Tab" });
  await page.getByRole("button", { name: "Format JSON" }).click();
  await expect(outputBox(page)).toHaveValue('{\n\t"a": 1\n}');
});

test("E16 (AC-5): invalid input shows the validator's error and no output or download", async ({
  page,
}) => {
  await page.goto("/");
  await formatText(page, '{"a": 1,}');
  await expect(page.locator("#result")).toContainText("Line 1, column 9");
  await expect(page.locator("#output-area")).toBeHidden();
  await expect(page.locator("#download-link")).toBeHidden();
});

test("E17 (AC-6): a result of 5 MB or less is shown in the output box", async ({ page }) => {
  await page.goto("/");
  // About 1 MB of output: each item becomes about 5 bytes when indented.
  await formatText(page, `[${"1,".repeat(200_000)}1]`);
  await expect(outputBox(page)).toBeVisible();
  await expect(page.locator("#output-note")).toBeEmpty();
  await expect(outputBox(page)).not.toHaveValue("");
});

test("E18 (AC-7): a result over 5 MB is not shown, but the download is offered", async ({
  page,
}) => {
  await page.goto("/");
  // About 6 MB of output.
  await formatText(page, `[${"1,".repeat(1_200_000)}1]`);
  await expect(page.locator("#output-note")).toContainText("too large to show");
  await expect(outputBox(page)).toHaveValue("");
  await expect(page.locator("#download-link")).toBeVisible();
});

test("E20 (AC-8): a file named data.json downloads as data.formatted.json", async ({ page }) => {
  await page.goto("/");
  await page.locator("#file-input").setInputFiles({
    name: "data.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"a":1}'),
  });
  await page.getByRole("button", { name: "Format JSON" }).click();
  await expect(page.locator("#download-link")).toHaveAttribute("download", "data.formatted.json");
});

test("E20 (FR-7): a file not ending in .json gets the suffix added, and pasted text is formatted.json", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#file-input").setInputFiles({
    name: "data.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("[1]"),
  });
  await page.getByRole("button", { name: "Format JSON" }).click();
  await expect(page.locator("#download-link")).toHaveAttribute(
    "download",
    "data.txt.formatted.json",
  );
  await formatText(page, "[1]");
  await expect(page.locator("#download-link")).toHaveAttribute("download", "formatted.json");
});

test("E21 (AC-11): no network request carries the input or the output", async ({ page }) => {
  const marker = "zzsecretmarker";
  const bodies: string[] = [];
  page.on("request", (request) => {
    bodies.push(request.url(), request.postData() ?? "");
  });
  await page.goto("/");
  await formatText(page, `{"a":"${marker}"}`);
  await expect(outputBox(page)).toHaveValue(new RegExp(marker));
  expect(bodies.some((text) => text.includes(marker))).toBe(false);
});

test("E26 (AC-9): a file one byte over 100 MB is refused and not formatted", async ({ page }) => {
  // Written to a temporary folder for this test only, and deleted afterwards. Not committed.
  const dir = mkdtempSync(path.join(tmpdir(), "jsonformatter-"));
  const big = path.join(dir, "too-big.json");
  try {
    const fd = openSync(big, "w");
    ftruncateSync(fd, 100 * 1024 * 1024 + 1);
    closeSync(fd);
    await page.goto("/");
    await page.locator("#file-input").setInputFiles(big);
    await page.getByRole("button", { name: "Format JSON" }).click();
    await expect(page.locator("#result")).toContainText("File is over 100 MB. It was not read.");
    await expect(page.locator("#output-area")).toBeHidden();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("E27 (AC-12): the whole format path works from the keyboard, with a visible focus", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a":1}');
  // The indent is a menu since spec 013 FR-4; an arrow key moves its choice without opening it.
  const menu = page.getByRole("combobox", { name: "Indent" });
  await menu.focus();
  await page.keyboard.press("ArrowDown");
  await expect(menu).toHaveValue("4");
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "Format JSON" })).toBeFocused();
  const focusVisible = await page.evaluate(() => document.activeElement?.matches(":focus-visible"));
  expect(focusVisible).toBe(true);
  await page.keyboard.press("Enter");
  await expect(outputBox(page)).toHaveValue('{\n    "a": 1\n}');
});
