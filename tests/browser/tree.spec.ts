// The tree view in the page (spec 004). E11 to E21 in specs/004-tree-view/evals.md.
import { expect, test, type Page } from "@playwright/test";

// Checks the text, then presses Show tree: the tree is drawn only on that press (spec 005, FR-3, FR-4).
async function checkText(page: Page, text: string) {
  await page.getByLabel("Paste JSON").fill(text);
  await page.getByRole("button", { name: "Check JSON" }).click();
  await page.getByRole("button", { name: "Show tree" }).click();
}

const rows = (page: Page) => page.getByRole("treeitem");

test("E11 (AC-1): the file starts as one closed row, and opening it shows its keys", async ({
  page,
}) => {
  await page.goto("/");
  await checkText(page, '{"name": "Ada", "tags": ["x", "y"]}');
  await expect(rows(page)).toHaveCount(1);
  const root = rows(page).first();
  await expect(root).toHaveAttribute("aria-expanded", "false");
  await expect(root).toContainText("object (2 keys)");

  await root.click();
  await expect(rows(page)).toHaveCount(3);
  await expect(page.getByRole("treeitem", { name: /name/ })).toContainText("Ada");
  await expect(page.getByRole("treeitem", { name: /tags/ })).toContainText("array (2 items)");
});

test("E12 (AC-2): a list is closed with its count, and opening it shows its three items", async ({
  page,
}) => {
  await page.goto("/");
  await checkText(page, "[1, 2, 3]");
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toContainText("array (3 items)");
  await rows(page).first().click();
  await expect(rows(page)).toHaveCount(4);
});

test("E13 (AC-3): a long text value is cut at 80 characters, with a control for the rest", async ({
  page,
}) => {
  await page.goto("/");
  const long = "a".repeat(200);
  await checkText(page, `{"s": "${long}"}`);
  await rows(page).first().click();
  const value = rows(page).nth(1);
  await expect(value).toContainText("a".repeat(80));
  await expect(value).not.toContainText("a".repeat(81));

  await page.getByRole("button", { name: "Show the whole value" }).click();
  await expect(value).toContainText(long);
});

test("E14 (AC-4): a repeated key shows both entries, in order, and marks the second", async ({
  page,
}) => {
  await page.goto("/");
  await checkText(page, '{"id": 1, "id": 2}');
  await rows(page).first().click();
  await expect(rows(page)).toHaveCount(3);
  const repeated = rows(page).filter({ hasText: "repeat" });
  await expect(repeated).toHaveCount(1);
  await expect(repeated).toContainText("2");
  await expect(rows(page).nth(1)).toContainText("1");
});

test("E15 (AC-5): invalid input shows the validator's error and no tree", async ({ page }) => {
  await page.goto("/");
  await checkText(page, '{"a": 1,}');
  await expect(page.locator("#result")).toContainText("Line 1, column 9");
  await expect(rows(page)).toHaveCount(0);
});

test("E16 (AC-6): a valid input of 4.6 MB shows its top level within 2 seconds", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill(`[${"1,".repeat(2_300_000)}1]`);
  const started = Date.now();
  await page.getByRole("button", { name: "Check JSON" }).click();
  await page.getByRole("button", { name: "Show tree" }).click();
  await expect(rows(page).first()).toBeVisible({ timeout: 10_000 });
  const seconds = (Date.now() - started) / 1000;
  expect(seconds).toBeLessThan(2);
  await expect(rows(page).first()).toContainText("array (2300001 items)");
});

test("E17 (AC-7): a valid input over 5 MB shows a note and no tree", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill(`[${"1,".repeat(2_700_000)}1]`);
  await page.getByRole("button", { name: "Check JSON" }).click();
  await page.getByRole("button", { name: "Show tree" }).click();
  await expect(page.locator("#result")).toContainText("not shown for input over 5 MB");
  await expect(rows(page)).toHaveCount(0);
});

test("E18 (AC-8): arrow keys move between rows, and Enter opens and closes one", async ({
  page,
}) => {
  await page.goto("/");
  await checkText(page, '{"a": {"b": 1}}');
  const root = rows(page).first();
  await root.focus();
  await page.keyboard.press("Enter");
  await expect(rows(page)).toHaveCount(2);

  await page.keyboard.press("ArrowDown");
  await expect(rows(page).nth(1)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(rows(page)).toHaveCount(3);

  await page.keyboard.press("ArrowUp");
  await expect(root).toBeFocused();
  expect(await root.evaluate((el) => el.matches(":focus-visible"))).toBe(true);

  await page.keyboard.press("Enter");
  await expect(rows(page)).toHaveCount(1);
});

test("E19 (AC-9): no network request carries the input, and nothing is stored", async ({
  page,
}) => {
  const marker = "zztreemarker";
  const bodies: string[] = [];
  page.on("request", (request) => {
    bodies.push(request.url(), request.postData() ?? "");
  });
  await page.goto("/");
  await checkText(page, `{"a": "${marker}"}`);
  await rows(page).first().click();
  await expect(rows(page).nth(1)).toContainText(marker);
  expect(bodies.some((text) => text.includes(marker))).toBe(false);
  const stored = await page.evaluate(() => localStorage.length + sessionStorage.length);
  expect(stored).toBe(0);
});

test("E20 (AC-11): clicking and typing on the tree changes neither the input nor the output panel's tree", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a": 1}');
  await page.getByRole("button", { name: "Check JSON" }).click();
  await page.getByRole("button", { name: "Show tree" }).click();
  // Actions start one frame later, after the busy mark is drawn (spec 007 FR-7).
  await expect(rows(page).first()).toBeVisible();
  const before = await rows(page).count();

  await rows(page).first().click();
  await rows(page).nth(1).click();
  await page.keyboard.type("xyz");

  await expect(page.getByLabel("Paste JSON")).toHaveValue('{"a": 1}');
  await expect(rows(page)).toHaveCount(before + 1);
});

test("E21 (FR-9): empty input shows the empty message and no tree", async ({ page }) => {
  await page.goto("/");
  await checkText(page, "   ");
  await expect(page.locator("#result")).toContainText("Empty input");
  await expect(rows(page)).toHaveCount(0);
});
