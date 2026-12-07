// Layout, colour, focus, size and the one output panel (spec 005; E1 to E18 in specs/005-ui-redesign/evals.md).
import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

type Scheme = "dark" | "light";

const SCHEME_BACKGROUND: Record<Scheme, string> = {
  dark: "rgb(19, 19, 20)", // Material surface (spec 008 FR-1)
  light: "rgb(248, 250, 253)",
};

/** Parses a computed "rgb(r, g, b)" or "rgba(r, g, b, a)" colour. */
function parseRgb(value: string): [number, number, number] {
  const [r, g, b] = (value.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
  return [r, g, b];
}

/** The on-screen box of the first element matching `selector`; the test fails if there is none. */
async function boxOf(page: Page, selector: string) {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`no box for ${selector}`);
  return box;
}

/** WCAG relative luminance of an sRGB colour. */
function luminance([r, g, b]: [number, number, number]): number {
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio between two computed colours. */
function contrast(a: string, b: string): number {
  const la = luminance(parseRgb(a));
  const lb = luminance(parseRgb(b));
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** The computed colours of one element, used to check its contrast. */
async function colours(page: Page, selector: string) {
  return page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const style = getComputedStyle(el);
      // Collect backgrounds up the tree until an opaque one, then blend the see-through layers on
      // top of it (spec 006 glass), which is what the text sits on.
      const layers: number[][] = [];
      let node: Element | null = el;
      while (node) {
        const parts = (getComputedStyle(node).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
        const alpha = parts.length > 3 ? parts[3] : 1;
        if (alpha > 0) layers.push([parts[0], parts[1], parts[2], alpha]);
        if (alpha === 1) break;
        node = node.parentElement;
      }
      let blended = [255, 255, 255];
      for (const [r, g, b, a] of layers.reverse()) {
        blended = [r, g, b].map((c, i) => c * a + blended[i] * (1 - a));
      }
      const background = `rgb(${blended.map(Math.round).join(", ")})`;
      return {
        text: style.color,
        background,
        outline: style.outlineColor,
        outlineStyle: style.outlineStyle,
      };
    });
}

async function checkThenTree(page: Page, text: string) {
  await page.getByLabel("Paste JSON").fill(text);
  await page.getByRole("button", { name: "Check JSON" }).click();
}

const rows = (page: Page) => page.getByRole("treeitem");

test("E1 (AC-1): at 1280 px the input and the output panel are side by side", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const input = await boxOf(page, ".workspace > .card");
  const output = await boxOf(page, "#output-panel");
  expect(output.x).toBeGreaterThan(input.x + input.width);
  expect(Math.abs(output.y - input.y)).toBeLessThan(40);
});

test("E2 (AC-2, NFR-3): at 390 px the output panel is below the input and nothing scrolls sideways", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const inputSection = await boxOf(page, ".workspace > .card");
  const output = await boxOf(page, "#output-panel");
  expect(output.y).toBeGreaterThanOrEqual(inputSection.y + inputSection.height);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});

// The 80 rem cap of spec 005 is replaced by the full width of spec 007 FR-3 (24 px margins).
test("E3 (NFR-3, spec 007 FR-3): at 1920 px nothing scrolls sideways and the panels use the full width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
  const workspace = await boxOf(page, ".workspace");
  expect(workspace.width).toBeGreaterThanOrEqual(1920 - 2 * 24);
});

test("E4 (AC-3, FR-2): Format then Minify shows only the newer result", async ({ page }) => {
  await page.goto("/");
  await checkThenTree(page, '{"name": "Ada", "tags": ["x", "y"], "score": 1.0}');
  await page.getByRole("button", { name: "Format JSON" }).click();
  await expect(page.getByLabel("Formatted JSON")).toHaveValue(/\n/);
  await page.getByRole("button", { name: "Minify JSON" }).click();
  await expect(page.getByLabel("Minified JSON")).toHaveValue(
    '{"name":"Ada","tags":["x","y"],"score":1.0}',
  );
  // A success shows no message any more (spec 013 FR-11): only the newer output.
  await expect(page.locator("#result")).toBeEmpty();
  await expect(page.getByLabel("Formatted JSON")).toHaveCount(0);
});

test("E5 (AC-4, FR-3, FR-4): no tree until Show tree, then one closed row", async ({ page }) => {
  await page.goto("/");
  await checkThenTree(page, '{"name": "Ada", "tags": ["x", "y"]}');
  await expect(rows(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Show tree" }).click();
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page).first()).toHaveAttribute("aria-expanded", "false");
});

test("E6 (AC-5, FR-4): Show tree on invalid input shows the validator's error and no tree", async ({
  page,
}) => {
  await page.goto("/");
  await checkThenTree(page, '{"a": 1,}');
  await page.getByRole("button", { name: "Show tree" }).click();
  await expect(page.locator("#result")).toContainText("Invalid JSON. Line 1");
  await expect(rows(page)).toHaveCount(0);
});

test("E7 (FR-4): Show tree on empty input shows the empty message and no tree", async ({
  page,
}) => {
  await page.goto("/");
  await checkThenTree(page, "   ");
  await page.getByRole("button", { name: "Show tree" }).click();
  await expect(page.locator("#result")).toContainText("Error: Empty input.");
  await expect(rows(page)).toHaveCount(0);
});

// "No preference" is not tested: Chromium reports light for it, so spec 005 §7 (dark when nothing is
// reported) is an open question, not a passing check.
test("E8 (AC-6, FR-5): the page follows dark and light", async ({ browser }) => {
  // A fresh context for each setting, so one setting cannot carry over to the next.
  for (const [scheme, expected] of [
    ["dark", SCHEME_BACKGROUND.dark],
    ["light", SCHEME_BACKGROUND.light],
  ] as const) {
    const context = await browser.newContext({
      baseURL: "http://localhost:4173",
      colorScheme: scheme,
    });
    const page = await context.newPage();
    await page.goto("/");
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(background, `colour scheme ${scheme}`).toBe(expected);
    await context.close();
  }
});

test("E9 (AC-7, FR-6): button labels keep their wording", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Check JSON", "Format JSON", "Minify JSON", "Show tree"]) {
    await expect(page.getByRole("button", { name })).toBeVisible();
  }
});

test("E10 (AC-8, FR-7): every control shows a focus outline, in dark and light", async ({
  page,
}) => {
  for (const scheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/");
    // Toolbar order of spec 007 FR-2, then the input panel (file button first, spec 008 FR-10, then
    // its full-screen button, spec 011 FR-1).
    const order = [
      "#check-button",
      "#format-button",
      "#indent", // a menu since spec 013 FR-4
      "#minify-button",
      "#tree-button",
      "#theme-toggle", // one button since spec 013 FR-5
      "#file-input",
      "#input-panel .full-screen-button",
      "#input-text",
    ];
    for (const selector of order) {
      await page.keyboard.press("Tab");
      const focused = page.locator(selector).first();
      await expect(focused).toBeFocused();
      if (selector === "#input-text") {
        // A text box shows focus by its heading line instead of an outline (spec 013 FR-13).
        await expect(page.locator("#input-panel .panel-head")).toHaveCSS(
          "border-bottom-width",
          "2px",
        );
        continue;
      }
      const outline = await focused.evaluate((el) => getComputedStyle(el).outlineStyle);
      expect(outline, `${scheme}: ${selector}`).not.toBe("none");
    }
  }
});

test("E12 (AC-10, NFR-1): text, buttons and focus meet the contrast rule in both settings", async ({
  page,
}) => {
  for (const scheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/");
    const body = await colours(page, "body");
    expect(contrast(body.text, body.background), `${scheme} body text`).toBeGreaterThanOrEqual(4.5);
    const textarea = await colours(page, "#input-text");
    expect(contrast(textarea.text, textarea.background), `${scheme} input`).toBeGreaterThanOrEqual(
      4.5,
    );
    const primary = await colours(page, "#check-button");
    expect(
      contrast(primary.text, primary.background),
      `${scheme} primary button`,
    ).toBeGreaterThanOrEqual(4.5);
    const secondary = await colours(page, "#minify-button");
    expect(
      contrast(secondary.text, secondary.background),
      `${scheme} secondary button`,
    ).toBeGreaterThanOrEqual(4.5);
    const intro = await colours(page, ".status-privacy"); // the intro line's successor (spec 013 FR-9)
    expect(contrast(intro.text, intro.background), `${scheme} status text`).toBeGreaterThanOrEqual(
      4.5,
    );
    const focusHex = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--focus"),
    );
    const card = await colours(page, "#output-panel");
    expect(
      contrast(rgbOf(focusHex), card.background),
      `${scheme} focus ring`,
    ).toBeGreaterThanOrEqual(3);
  }
});

/** Turns a CSS hex colour (e.g. "#ffd166") into an "rgb(...)" string the contrast helper reads. */
function rgbOf(hex: string): string {
  const v = hex.trim().replace("#", "");
  const n = parseInt(v, 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}

// 44-pixel controls are a touch-screen rule since spec 012 FR-4; a mouse gets compact sizes.
test.describe("touch screen", () => {
  test.use({ hasTouch: true });

  test("E13 (NFR-2): body text is at least 14.4 px and buttons at least 44 px high at 390 px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const fontSize = await page.evaluate(() =>
      parseFloat(getComputedStyle(document.body).fontSize),
    );
    // 14.4 px since spec 013 FR-14 (10% smaller); touch keeps 44 px buttons.
    expect(fontSize).toBeGreaterThanOrEqual(14.4);
    for (const name of ["Check JSON", "Format JSON", "Minify JSON", "Show tree"]) {
      const box = await page.getByRole("button", { name }).boundingBox();
      expect(box?.height ?? 0, name).toBeGreaterThanOrEqual(44);
    }
  });
});

test("E15 (FR-2): one output panel, and it holds only the newest result", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#output-panel")).toHaveCount(1);
  await checkThenTree(page, '{"a": 1}');
  await page.getByRole("button", { name: "Format JSON" }).click();
  await expect(page.getByLabel("Formatted JSON")).toBeVisible();
  await page.getByRole("button", { name: "Show tree" }).click();
  await expect(page.getByLabel("Formatted JSON")).toBeHidden();
  await expect(rows(page)).toHaveCount(1);
  await expect(page.locator("#result")).toHaveText("");
});

test("E17 (FR-3): the indent choice sits with Format JSON and sets its indent", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a":1}');
  await page.getByRole("combobox", { name: "Indent" }).selectOption({ label: "4 spaces" });
  await page.getByRole("button", { name: "Format JSON" }).click();
  await expect(page.getByLabel("Formatted JSON")).toHaveValue('{\n    "a": 1\n}');
  const format = await boxOf(page, ".format-group");
  const indent = await boxOf(page, "#indent");
  expect(Math.abs(format.y - indent.y)).toBeLessThan(60);
});

// Spec 008 FR-3 replaces spec 006 FR-3: one button family. Spec 013 FR-1 makes all four actions
// plain, none filled; the indent choice is a menu (FR-4).
test("E22 (spec 008 FR-3): buttons share one height, none is filled, and the indent menu sits with Format", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const names = ["Check JSON", "Format JSON", "Minify JSON", "Show tree"];
  const primaryHex = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--md-primary"),
  );
  const heights = [];
  const filled = [];
  for (const name of names) {
    const button = page.getByRole("button", { name });
    heights.push((await button.boundingBox())?.height ?? 0);
    const bg = await button.evaluate((el) => getComputedStyle(el).backgroundColor);
    if (bg === rgbOf(primaryHex)) filled.push(name);
  }
  expect(new Set(heights).size).toBe(1);
  expect(filled).toEqual([]);
  const segmented = await boxOf(page, "#indent");
  const format = await boxOf(page, "#format-button");
  expect(Math.abs(segmented.y - format.y)).toBeLessThan(60);
});

test("E20 (T006): screenshots are written for a person to review at each size and setting", async ({
  page,
}) => {
  const dir = path.resolve("test-results/look");
  mkdirSync(dir, { recursive: true });
  for (const scheme of ["dark", "light"] as const) {
    for (const width of [390, 1280, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      await checkThenTree(page, '{"name": "Ada", "tags": ["x", "y"], "score": 1.0}');
      await page.getByRole("button", { name: "Show tree" }).click();
      await page.screenshot({ path: path.join(dir, `${scheme}-${width}.png`), fullPage: true });
    }
  }
});

test("E23 (AC-12, FR-12): the switch overrides the computer's setting", async ({ browser }) => {
  const context = await browser.newContext({
    baseURL: "http://localhost:4173",
    colorScheme: "dark",
  });
  const page = await context.newPage();
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  // The colours fade over 250 ms (spec 006 FR-5), so the check waits for the end colour.
  await expect(page.locator("body")).toHaveCSS("background-color", SCHEME_BACKGROUND.light);
  // One theme button since spec 013 FR-5: it now offers the other theme.
  await expect(page.locator("#theme-toggle")).toHaveAccessibleName("Switch to dark theme");
  await context.close();
});

test("E24 (AC-12, FR-9, FR-12): the choice survives a reload, and only the choice is saved", async ({
  browser,
}) => {
  const context = await browser.newContext({
    baseURL: "http://localhost:4173",
    colorScheme: "dark",
  });
  const page = await context.newPage();
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.reload();
  await expect(page.locator("body")).toHaveCSS("background-color", SCHEME_BACKGROUND.light);

  const typed = '{"secret": "e24-marker"}';
  await page.getByLabel("Paste JSON").fill(typed);
  await page.getByRole("button", { name: "Check JSON" }).click();
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  expect(stored).toContain("theme");
  expect(stored).not.toContain("e24-marker");
  await context.close();
});
