// Minifying in the page (spec 003). E14 to E24 in specs/003-minify-json/evals.md.
import { mkdtempSync, openSync, closeSync, ftruncateSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

async function minifyText(page: Page, text: string) {
  await page.getByLabel("Paste JSON").fill(text);
  await page.getByRole("button", { name: "Minify JSON" }).click();
}

const outputBox = (page: Page) => page.getByLabel("Minified JSON");

test("E14 (AC-1): the output is on one line with no spaces outside strings", async ({ page }) => {
  await page.goto("/");
  await minifyText(page, '{"a": 1, "b": [true, null]}');
  await expect(outputBox(page)).toHaveValue('{"a":1,"b":[true,null]}');
});

test("E15 (AC-2): spaces inside a string are kept", async ({ page }) => {
  await page.goto("/");
  await minifyText(page, '{"k": "a  b"}');
  await expect(outputBox(page)).toHaveValue('{"k":"a  b"}');
});

test("E16 (AC-3): numbers are kept as written", async ({ page }) => {
  await page.goto("/");
  await minifyText(page, "[1.0, 1e3]");
  await expect(outputBox(page)).toHaveValue("[1.0,1e3]");
});

test("E17 (AC-4): a repeated key is kept, in order", async ({ page }) => {
  await page.goto("/");
  await minifyText(page, '{"id": 1, "id": 2}');
  await expect(outputBox(page)).toHaveValue('{"id":1,"id":2}');
});

test("E18 (AC-5): invalid input shows the validator's error and no output or download", async ({
  page,
}) => {
  await page.goto("/");
  await minifyText(page, '{"a": 1,}');
  await expect(page.locator("#minify-result")).toContainText("Line 1, column 9");
  await expect(page.locator("#minify-output-area")).toBeHidden();
  await expect(page.locator("#minify-download-link")).toBeHidden();
});

test("E19 (AC-6): a result of 5 MB or less is shown in the output box", async ({ page }) => {
  await page.goto("/");
  // About 1.2 MB of input; the minified output is about 0.8 MB.
  await minifyText(page, `[${"1, ".repeat(400_000)}1]`);
  await expect(outputBox(page)).toBeVisible();
  await expect(page.locator("#minify-output-note")).toBeEmpty();
  await expect(outputBox(page)).not.toHaveValue("");
});

test("E20 (AC-7): a result over 5 MB is not shown, but the download is offered", async ({
  page,
}) => {
  await page.goto("/");
  // About 9 MB of input; the minified output is about 6 MB.
  await minifyText(page, `[${"1, ".repeat(3_000_000)}1]`);
  await expect(page.locator("#minify-output-note")).toContainText("too large to show");
  await expect(outputBox(page)).toHaveValue("");
  await expect(page.locator("#minify-download-link")).toBeVisible();
});

test("E21 (AC-8): a file named data.json downloads as data.min.json; pasted text as minified.json", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#file-input").setInputFiles({
    name: "data.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"a": 1}'),
  });
  await page.getByRole("button", { name: "Minify JSON" }).click();
  await expect(page.locator("#minify-download-link")).toHaveAttribute("download", "data.min.json");
  await minifyText(page, "[1]");
  await expect(page.locator("#minify-download-link")).toHaveAttribute("download", "minified.json");
});

test("E22 (AC-9): a file one byte over 100 MB is refused and not minified", async ({ page }) => {
  // Written to a temporary folder for this test only, and deleted afterwards. Not committed.
  const dir = mkdtempSync(path.join(tmpdir(), "jsonformatter-"));
  const big = path.join(dir, "too-big.json");
  try {
    const fd = openSync(big, "w");
    ftruncateSync(fd, 100 * 1024 * 1024 + 1);
    closeSync(fd);
    await page.goto("/");
    await page.locator("#file-input").setInputFiles(big);
    await page.getByRole("button", { name: "Minify JSON" }).click();
    await expect(page.locator("#minify-result")).toContainText(
      "File is over 100 MB. It was not read.",
    );
    await expect(page.locator("#minify-output-area")).toBeHidden();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("E23 (AC-11): no network request carries the input or the output", async ({ page }) => {
  const marker = "zzminifymarker";
  const bodies: string[] = [];
  page.on("request", (request) => {
    bodies.push(request.url(), request.postData() ?? "");
  });
  await page.goto("/");
  await minifyText(page, `{"a": "${marker}"}`);
  await expect(outputBox(page)).toHaveValue(new RegExp(marker));
  expect(bodies.some((text) => text.includes(marker))).toBe(false);
});

test("E24 (AC-12): minify and download work from the keyboard, with a visible focus", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a": 1}');
  const button = page.getByRole("button", { name: "Minify JSON" });
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(outputBox(page)).toHaveValue('{"a":1}');
  const focusVisible = await button.evaluate((el) => el.matches(":focus-visible"));
  expect(focusVisible).toBe(true);

  const link = page.getByRole("link", { name: "Download minified file" });
  await link.focus();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.keyboard.press("Enter"),
  ]);
  expect(download.suggestedFilename()).toBe("minified.json");
  expect(await link.evaluate((el) => el.matches(":focus-visible"))).toBe(true);
});
