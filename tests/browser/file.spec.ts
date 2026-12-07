// T016: file open (AC-1 open, AC-5, read failure from spec §7; E1, E5, E34).
import { mkdtempSync, openSync, closeSync, ftruncateSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test } from "@playwright/test";

const sample = path.resolve("tests/data/sample-10000-records.json");

test("AC-1: the 10,000-record sample opens as Valid with 10,000 items", async ({ page }) => {
  await page.goto("/");
  await page.locator("#file-input").setInputFiles(sample);
  await page.getByRole("button", { name: "Check JSON" }).click();
  // The verdict now shows in the status bar (spec 013 FR-9, FR-11).
  await expect(page.locator(".status-verdict")).toHaveText("Valid JSON");
  // The count is grouped like the status bar's numbers, and the size moved there (spec 013 FR-9, FR-11).
  await expect(page.locator("#result")).toHaveText("Top-level items: 10,000");
  await expect(page.locator(".status-counts")).toContainText("MB");
});

test("AC-5: a file one byte over 100 MB is refused and not read", async ({ page }) => {
  // Written to a temporary folder for this test only, and deleted afterwards. Not committed.
  const dir = mkdtempSync(path.join(tmpdir(), "jsonformatter-"));
  const big = path.join(dir, "too-big.json");
  try {
    const fd = openSync(big, "w");
    ftruncateSync(fd, 100 * 1024 * 1024 + 1);
    closeSync(fd);
    await page.goto("/");
    await page.locator("#file-input").setInputFiles(big);
    await page.getByRole("button", { name: "Check JSON" }).click();
    await expect(page.locator("#result")).toContainText("File is over 100 MB. It was not read.");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("spec §7: a file that cannot be read shows a message and can be replaced", async ({
  page,
}) => {
  // Make reading fail only for this file, so the failure path is exercised.
  await page.addInitScript(() => {
    const original = Blob.prototype.arrayBuffer;
    Blob.prototype.arrayBuffer = function () {
      if ((this as File).name === "unreadable.json") {
        return Promise.reject(new Error("simulated read failure"));
      }
      return original.call(this);
    };
  });
  await page.goto("/");
  await page.locator("#file-input").setInputFiles({
    name: "unreadable.json",
    mimeType: "application/json",
    buffer: Buffer.from("[1]"),
  });
  await page.getByRole("button", { name: "Check JSON" }).click();
  await expect(page.locator("#result")).toContainText(
    "Could not read the file. Pick another file.",
  );
  await page.locator("#file-input").setInputFiles(sample);
  await page.getByRole("button", { name: "Check JSON" }).click();
  // The verdict now shows in the status bar (spec 013 FR-9, FR-11).
  await expect(page.locator(".status-verdict")).toHaveText("Valid JSON");
});

test("AC-14: an opened file of 5 MB or less shows its text in the input box", async ({ page }) => {
  await page.goto("/");
  await page.locator("#file-input").setInputFiles({
    name: "small.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"name": "Ada"}'),
  });
  await expect(page.locator("#input-text")).toHaveValue('{"name": "Ada"}');
  await expect(page.locator("#file-name")).toHaveText("small.json");
});

test("AC-15: an opened file over 5 MB leaves the input box empty and shows its name", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#file-input").setInputFiles({
    name: "large.json",
    mimeType: "application/json",
    buffer: Buffer.from(`[${"1, ".repeat(2_000_000)}1]`),
  });
  await expect(page.locator("#file-name")).toHaveText("large.json");
  await expect(page.locator("#input-text")).toHaveValue("");
});
