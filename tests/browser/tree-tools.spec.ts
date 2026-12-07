// The tree tools (spec 014): search, Expand all, Collapse all, path and copy.
// E7 to E19 and E21 in specs/014-tree-tools/evals.md.
import { expect, test, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { contrast } from "./contrast";

const SAMPLE = path.resolve(__dirname, "../data/sample-10000-records.json");

const rows = (page: Page) => page.getByRole("treeitem");
const bar = (page: Page) => page.locator("#tree-tools");
const searchBox = (page: Page) => page.getByRole("searchbox", { name: "Search tree" });
const status = (page: Page) => page.locator("#tree-search-status");
const note = (page: Page) => page.locator("#tree-note");
const pathText = (page: Page) => page.locator("#tree-path-text");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function showTree(page: Page, text: string) {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill(text);
  await button(page, "Show tree").click();
  await expect(rows(page)).not.toHaveCount(0);
}

async function showSample(page: Page) {
  await page.goto("/");
  await page.locator("#file-input").setInputFiles(SAMPLE);
  await button(page, "Show tree").click();
  await expect(rows(page)).toHaveCount(1);
}

/** Rows of the sample whose key or value (as written) contains `query`, in any case. */
function countMatches(query: string): number {
  const q = query.toLowerCase();
  let count = 0;
  const visit = (value: unknown, key: string | null) => {
    const isContainer = value !== null && typeof value === "object";
    const text = isContainer ? "" : JSON.stringify(value);
    if ((key ?? "").toLowerCase().includes(q) || text.toLowerCase().includes(q)) count += 1;
    if (Array.isArray(value)) value.forEach((item) => visit(item, null));
    else if (isContainer) {
      for (const [k, v] of Object.entries(value as object)) visit(v, k);
    }
  };
  visit(JSON.parse(fs.readFileSync(SAMPLE, "utf8")), null);
  return count;
}

test("E7 (AC-1): the bar shows with the tree only", async ({ page }) => {
  await showTree(page, '{"a": 1}');
  await expect(bar(page)).toBeVisible();
  await expect(searchBox(page)).toBeVisible();
  await expect(button(page, "Expand all")).toBeVisible();
  await expect(button(page, "Collapse all")).toBeVisible();
  const barBox = await bar(page).boundingBox();
  const treeBox = await page.locator("#tree-view").boundingBox();
  expect((barBox?.y ?? 0) + (barBox?.height ?? 0)).toBeLessThanOrEqual((treeBox?.y ?? 0) + 1);

  await page.locator("#view-graph").click();
  await expect(bar(page)).toBeHidden();
  await page.locator("#view-tree").click();
  await expect(bar(page)).toBeVisible();

  await page.getByLabel("Paste JSON").fill('{"a": 1,}');
  await button(page, "Show tree").click();
  await expect(page.locator("#result")).toContainText("Line 1, column 9");
  await expect(bar(page)).toBeHidden();
});

test("E8 (AC-2, AC-3): Expand all shows the first 5,000 rows; Collapse all closes them", async ({
  page,
}) => {
  await showSample(page);
  await button(page, "Expand all").click();
  await expect(rows(page)).toHaveCount(5_000);
  await expect(note(page)).toBeVisible();
  await expect(note(page)).toContainText("5,000");

  await button(page, "Collapse all").click();
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toHaveAttribute("aria-expanded", "false");
  await expect(note(page)).toBeHidden();

  // The cut top list, closed and opened again, shows all its items (spec 004 FR-3).
  await button(page, "Expand all").click();
  await rows(page).first().click();
  await expect(rows(page)).toHaveCount(1);
  await rows(page).first().click();
  await expect(rows(page)).toHaveCount(10_001);
});

test("E8 (AC-2): a small document opens fully, with no note", async ({ page }) => {
  await showTree(page, '{"a": [1, 2]}');
  await button(page, "Expand all").click();
  await expect(rows(page)).toHaveCount(4);
  for (const container of await rows(page)
    .filter({ hasText: /object|array/ })
    .all()) {
    await expect(container).toHaveAttribute("aria-expanded", "true");
  }
  await expect(note(page)).toBeHidden();
});

test("E9 (AC-4): search finds rows in closed parts and goes to the first", async ({ page }) => {
  await showSample(page);
  await searchBox(page).fill("LAKE");
  await expect(status(page)).toHaveText(`1 of ${countMatches("lake")}`);
  const active = page.locator('[role="treeitem"][tabindex="0"]');
  await expect(active).toHaveCount(1);
  await expect(active).toContainText(/lake/i);
  await expect(active).toBeInViewport();
  await expect(searchBox(page)).toBeFocused();
});

test("E10 (AC-5): one character does nothing; search text is plain", async ({ page }) => {
  await showTree(page, '{"a.b": 1, "axb": 2}');
  await searchBox(page).fill("a");
  await page.waitForTimeout(600);
  await expect(status(page)).toHaveText("");
  await expect(page.locator("#tree-view mark")).toHaveCount(0);

  await searchBox(page).fill("a.b");
  await expect(status(page)).toHaveText("1 of 1");
  await expect(page.locator('[role="treeitem"][tabindex="0"]')).toContainText("a.b");
  await searchBox(page).fill("a?b");
  await expect(status(page)).toHaveText("No matches");
});

test("E11 (AC-6): next and previous wrap round, by key and by button", async ({ page }) => {
  await showTree(page, '["ab", "ab", "ab"]');
  await searchBox(page).fill("ab");
  await expect(status(page)).toHaveText("1 of 3");
  await searchBox(page).press("Enter");
  await searchBox(page).press("Enter");
  await expect(status(page)).toHaveText("3 of 3");
  await searchBox(page).press("Enter");
  await expect(status(page)).toHaveText("1 of 3");
  await searchBox(page).press("Shift+Enter");
  await expect(status(page)).toHaveText("3 of 3");
  await button(page, "Next match").click();
  await expect(status(page)).toHaveText("1 of 3");
  await button(page, "Previous match").click();
  await expect(status(page)).toHaveText("3 of 3");

  await searchBox(page).fill("zz");
  await expect(status(page)).toHaveText("No matches");
});

test("E12 (AC-7): matching text is marked, the current match more strongly", async ({ page }) => {
  await showTree(page, '{"lake": "Lake Ada", "x": "lake"}');
  await searchBox(page).fill("lake");
  await expect(status(page)).toHaveText("1 of 2");
  const marks = page.locator("#tree-view mark");
  await expect(marks).toHaveCount(3);
  for (const mark of await marks.all()) await expect(mark).toHaveText(/^lake$/i);
  const current = page.locator("#tree-view mark.current");
  await expect(current).toHaveCount(2);
  const outline = await current.first().evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe("none");
  const plain = page.locator("#tree-view mark:not(.current)").first();
  expect(await plain.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("none");
});

test("E13 (AC-8): Escape and clearing remove marks and keep rows open", async ({ page }) => {
  await showSample(page);
  await searchBox(page).fill("lake");
  await expect(status(page)).toHaveText(/^1 of /);
  const opened = await rows(page).count();
  expect(opened).toBeGreaterThan(1);
  await searchBox(page).press("Escape");
  await expect(status(page)).toHaveText("");
  await expect(page.locator("#tree-view mark")).toHaveCount(0);
  await expect(rows(page)).toHaveCount(opened);

  await searchBox(page).fill("lake");
  await expect(status(page)).toHaveText(/^1 of /);
  await searchBox(page).fill("");
  await expect(status(page)).toHaveText("");
  await expect(page.locator("#tree-view mark")).toHaveCount(0);
});

test("E14 (AC-9): the chosen row's path, by click and by arrow keys", async ({ page }) => {
  await showTree(
    page,
    String.raw`{"users": [{"name": "x"}, {"first name": "y", "it's": 1, "b\\c": 2, "_9": 3, "9a": 4}]}`,
  );
  await button(page, "Expand all").click();
  const expected = [
    "$",
    "$.users",
    "$.users[0]",
    "$.users[0].name",
    "$.users[1]",
    "$.users[1]['first name']",
    String.raw`$.users[1]['it\'s']`,
    String.raw`$.users[1]['b\\c']`,
    "$.users[1]._9",
    "$.users[1]['9a']",
  ];
  await expect(rows(page)).toHaveCount(expected.length);
  for (const [i, text] of expected.entries()) {
    await rows(page).nth(i).focus();
    await expect(pathText(page)).toHaveText(text);
  }
  await rows(page).nth(3).click();
  await expect(pathText(page)).toHaveText("$.users[0].name");
  await rows(page).nth(2).focus();
  await page.keyboard.press("ArrowDown");
  await expect(pathText(page)).toHaveText("$.users[0].name");
});

test.describe("copy", () => {
  test("E15 (AC-10): Copy puts the path on the clipboard and says Copied", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await showTree(page, '{"a": {"b": 1}}');
    await rows(page).first().click();
    await page.getByRole("treeitem", { name: /a:/ }).click();
    await expect(pathText(page)).toHaveText("$.a");
    const copy = page.locator("#tree-copy");
    await expect(copy).toHaveAccessibleName("Copy path");
    await copy.click();
    await expect(copy).toHaveText("Copied");
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("$.a");
    await expect(copy).toHaveText("Copy path", { timeout: 6_000 });
  });

  test("E15 (AC-10): a refused clipboard selects the path and says Copy failed", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () => Promise.reject(new Error("refused"));
    });
    await showTree(page, '{"a": 1}');
    await rows(page).first().click();
    await expect(pathText(page)).toHaveText("$");
    await page.locator("#tree-copy").click();
    await expect(page.locator("#tree-copy")).toHaveText("Copy failed");
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("$");
  });
});

test("E16 (AC-11): Show tree again resets the tools", async ({ page }) => {
  await showSample(page);
  await button(page, "Expand all").click();
  await expect(note(page)).toBeVisible();
  await searchBox(page).fill("lake");
  await expect(status(page)).toHaveText(/^1 of /);
  await rows(page).nth(1).focus();
  await expect(pathText(page)).toHaveText("$[0]");

  await button(page, "Show tree").click();
  await expect(rows(page)).toHaveCount(1);
  await expect(searchBox(page)).toHaveValue("");
  await expect(status(page)).toHaveText("");
  await expect(page.locator("#tree-view mark")).toHaveCount(0);
  await expect(page.locator("#tree-path")).toBeHidden();
  await expect(note(page)).toBeHidden();
});

test("E17 (AC-12): the tools leave the input and the output unchanged", async ({ page }) => {
  const text = '{"name": "Ada", "list": [1, 2, {"deep": "name"}]}';
  await showTree(page, text);
  const output = await page.locator("#output-text").inputValue();
  await button(page, "Expand all").click();
  await searchBox(page).fill("name");
  await expect(status(page)).toHaveText("1 of 2");
  await searchBox(page).press("Enter");
  await button(page, "Collapse all").click();
  await rows(page).first().click();
  await expect(page.getByLabel("Paste JSON")).toHaveValue(text);
  expect(await page.locator("#output-text").inputValue()).toBe(output);
});

test("E18 (AC-13): the tools use the page's plain buttons and stay above the tree in full screen", async ({
  page,
}) => {
  await showTree(page, '{"a": 1}');
  for (const name of ["Expand all", "Collapse all"]) {
    const style = await button(page, name).evaluate((el) => {
      const s = getComputedStyle(el);
      return { bg: s.backgroundColor, radius: s.borderTopLeftRadius, border: s.borderTopWidth };
    });
    expect(style.bg, name).toBe("rgba(0, 0, 0, 0)");
    expect(style.radius, name).toBe("6px");
    expect(style.border, name).toBe("0px");
    const box = await button(page, name).boundingBox();
    expect(box?.height ?? 0, name).toBeGreaterThanOrEqual(30);
    expect(box?.height ?? 0, name).toBeLessThanOrEqual(32);
  }
  await page.locator("#output-full-screen").click();
  await expect(bar(page)).toBeVisible();
  const barBox = await bar(page).boundingBox();
  const treeBox = await page.locator("#tree-view").boundingBox();
  expect((barBox?.y ?? 0) + (barBox?.height ?? 0)).toBeLessThanOrEqual((treeBox?.y ?? 0) + 1);
});

test.describe("touch screen", () => {
  test.use({ hasTouch: true });

  test("E18 (AC-13): tool buttons are at least 44 px high on touch", async ({ page }) => {
    await showTree(page, '{"a": 1}');
    for (const name of ["Expand all", "Collapse all", "Next match", "Previous match"]) {
      const box = await button(page, name).boundingBox();
      expect(box?.height ?? 0, name).toBeGreaterThanOrEqual(44);
    }
  });
});

test("E19 (AC-14): nothing leaves, is stored or logged, and keys stay text", async ({ page }) => {
  const requests: string[] = [];
  const logs: string[] = [];
  let dialog = false;
  page.on("console", (msg) => logs.push(msg.text()));
  page.on("dialog", async (d) => {
    dialog = true;
    await d.dismiss();
  });
  const key = "<img src=x onerror=alert(1)>";
  await showTree(page, JSON.stringify({ [key]: "secret-7731" }));
  page.on("request", (req) => requests.push(req.url()));

  await rows(page).first().click();
  await searchBox(page).fill("secret-77");
  await expect(status(page)).toHaveText("1 of 1");
  await rows(page).nth(1).click();
  await expect(pathText(page)).toHaveText(`$['${key}']`);
  await page.locator("#tree-copy").click();

  expect(requests).toEqual([]);
  expect(dialog).toBe(false);
  await expect(page.locator("#tree-view img, #tree-path img")).toHaveCount(0);
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
  expect(stored).not.toContain("secret-77");
  for (const line of logs) {
    expect(line).not.toContain("secret-77");
    expect(line).not.toContain("onerror");
  }
});

test("E21 (AC-16): keyboard order, names, live status", async ({ page }) => {
  await showTree(page, '{"a": 1}');
  await searchBox(page).focus();
  const order = ["Previous match", "Next match", "Expand all", "Collapse all"];
  for (const name of order) {
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveAccessibleName(name);
  }
  await expect(status(page)).toHaveAttribute("aria-live", "polite");
  await expect(page.locator("#tree-copy-status")).toHaveAttribute("aria-live", "polite");
});

for (const scheme of ["light", "dark"] as const) {
  test(`E21 (AC-16): mark and status contrast, ${scheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await showTree(page, '{"lake": "lake", "x": "lake"}');
    await searchBox(page).fill("lake");
    await expect(status(page)).toHaveText("1 of 2");
    const colours = await page.evaluate(() => {
      const css = (sel: string) => getComputedStyle(document.querySelector(sel) as Element);
      return {
        panel: css("#output-panel").backgroundColor,
        status: css("#tree-search-status").color,
        mark: css("#tree-view mark:not(.current)").backgroundColor,
        markText: css("#tree-view mark:not(.current)").color,
        current: css("#tree-view mark.current").backgroundColor,
        currentText: css("#tree-view mark.current").color,
      };
    });
    expect(contrast(colours.status, colours.panel)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colours.mark, colours.panel)).toBeGreaterThanOrEqual(3);
    expect(contrast(colours.markText, colours.mark)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colours.current, colours.panel)).toBeGreaterThanOrEqual(3);
    expect(contrast(colours.currentText, colours.current)).toBeGreaterThanOrEqual(4.5);
  });
}
