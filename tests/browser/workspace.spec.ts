// The workspace layout, press feedback and tree look (spec 007; E1 to E16 in
// specs/007-workspace-layout/evals.md).
import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const SAMPLE = path.resolve(__dirname, "../data/sample-10000-records.json");
const TYPES_JSON = '{"s": "x", "n": 1, "b": true, "z": null, "o": {"k": 1}}';

const box = async (page: Page, selector: string) => {
  const b = await page.locator(selector).first().boundingBox();
  if (!b) throw new Error(`no box for ${selector}`);
  return b;
};

function parse(value: string): [number, number, number] {
  const v = value.trim();
  if (v.startsWith("#")) {
    const n = parseInt(v.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const [r, g, b] = (v.match(/[\d.]+/g) ?? []).map(Number);
  return [r, g, b];
}

function contrast(a: string, b: string): number {
  const lum = (c: string) => {
    const [r, g, bl] = parse(c).map((v) => {
      const x = v / 255;
      return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const token = (page: Page, name: string) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);

async function showTree(page: Page, text: string) {
  await page.getByLabel("Paste JSON").fill(text);
  await page.getByRole("button", { name: "Show tree" }).click();
  await page.getByRole("treeitem").first().click();
}

// Spec 012 FR-1 merged the title bar into the toolbar: the name now leads it.
test("E1 (AC-1, FR-1, FR-2): the name, then the toolbar in order", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  expect(await page.locator(".toolbar").evaluate((bar) => bar.firstElementChild?.tagName)).toBe(
    "H1",
  );
  const order = await page
    .locator(".toolbar")
    .evaluate((bar) => Array.from(bar.querySelectorAll("button, select")).map((el) => el.id));
  // The indent menu and the one theme button replace the switches (spec 013 FR-4, FR-5).
  expect(order).toEqual([
    "check-button",
    "format-button",
    "indent",
    "minify-button",
    "tree-button",
    "theme-toggle",
  ]);
});

test("E2 (AC-2, FR-2): one toolbar row from 1440 px", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const tops = await page
    .locator(".toolbar")
    .evaluate((bar) =>
      Array.from(bar.querySelectorAll("button, .file-label, .segmented")).map(
        (el) => el.getBoundingClientRect().top,
      ),
    );
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThanOrEqual(4);
});

test("E3 (AC-3, FR-3, FR-4): panels fill the window and a big tree scrolls inside", async ({
  page,
}) => {
  for (const [width, height] of [
    [1280, 800],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.locator("#file-input").setInputFiles(SAMPLE);
    await page.getByRole("button", { name: "Show tree" }).click();
    await page.getByRole("treeitem").first().click();
    await expect(page.getByRole("treeitem")).toHaveCount(10001);
    // The panels reach the one-line footer at the window's bottom (spec 012 FR-3).
    const footer = await box(page, "footer");
    expect(height - (footer.y + footer.height), `${width}`).toBeLessThanOrEqual(12);
    for (const card of await page.locator(".card").all()) {
      const b = await card.boundingBox();
      expect(footer.y - ((b?.y ?? 0) + (b?.height ?? 0)), `${width}`).toBeLessThanOrEqual(12);
    }
    const page_ = await page.evaluate(() => ({
      scroll: document.documentElement.scrollHeight,
      client: document.documentElement.clientHeight,
    }));
    expect(page_.scroll, `${width}`).toBe(page_.client);
    const tree = await page.locator("#tree-view").evaluate((el) => ({
      scroll: el.scrollHeight,
      client: el.clientHeight,
      bottom: el.getBoundingClientRect().bottom,
      cardBottom: el.closest(".card")?.getBoundingClientRect().bottom ?? 0,
    }));
    expect(tree.scroll).toBeGreaterThan(tree.client);
    expect(tree.bottom).toBeLessThanOrEqual(tree.cardBottom);
  }
});

test("E4 (AC-4, FR-3): a short window keeps panels at least 420 px", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/");
  for (const card of await page.locator(".card").all()) {
    expect((await card.boundingBox())?.height).toBeGreaterThanOrEqual(420);
  }
});

test("E5 (AC-5, FR-5): phone layout stacks toolbar, input, result", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toolbar = await box(page, ".toolbar");
  const input = await box(page, "#input-panel");
  const output = await box(page, "#output-panel");
  expect(toolbar.y).toBeLessThan(input.y);
  expect(input.y).toBeLessThan(output.y);
  // 20 rem (FR-5); a rem is 14.4 px since spec 013 FR-14.
  const rem = await page.evaluate(() =>
    parseFloat(getComputedStyle(document.documentElement).fontSize),
  );
  expect((await box(page, "#input-text")).height).toBeGreaterThanOrEqual(20 * rem);
  await showTree(page, '{"a": [1, 2, 3]}');
  expect((await box(page, "#output-panel")).height).toBeLessThanOrEqual(844 * 0.75 + 1);
});

test("E6 (AC-6, FR-6): the current action moves, and opening a file clears it", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a": 1}');
  const current = page.locator('.toolbar [aria-current="true"]');
  await page.getByRole("button", { name: "Format JSON" }).click();
  await expect(current).toHaveText("Format JSON");
  await page.getByRole("button", { name: "Minify JSON" }).click();
  await expect(current).toHaveCount(1);
  await expect(current).toHaveText("Minify JSON");
  await page.locator("#file-input").setInputFiles(SAMPLE);
  await expect(current).toHaveCount(0);
});

test("E7 (AC-7, FR-7): the busy mark is set before the work and removed after", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("#file-input").setInputFiles(SAMPLE);
  await page.evaluate(() => {
    const button = document.getElementById("check-button") as HTMLElement;
    const result = document.getElementById("result") as HTMLElement;
    const log: string[] = [];
    (window as unknown as { busyLog: string[] }).busyLog = log;
    new MutationObserver(() => log.push(`busy:${button.getAttribute("aria-busy")}`)).observe(
      button,
      { attributeFilter: ["aria-busy"] },
    );
    new MutationObserver(() => log.push("result")).observe(result, { childList: true });
  });
  await page.getByRole("button", { name: "Check JSON" }).click();
  // The verdict now shows in the status bar (spec 013 FR-9, FR-11).
  await expect(page.locator(".status-verdict")).toHaveText("Valid JSON");
  const log = await page.evaluate(() => (window as unknown as { busyLog: string[] }).busyLog);
  const busy = log.indexOf("busy:true");
  expect(busy).toBeGreaterThanOrEqual(0);
  expect(log.lastIndexOf("result")).toBeGreaterThan(busy);
  await expect(page.getByRole("button", { name: "Check JSON" })).not.toHaveAttribute(
    "aria-busy",
    "true",
  );
});

test("E9 (AC-9, FR-9): the heading names the action, and a file resets it", async ({ page }) => {
  await page.goto("/");
  const heading = page.locator("#result-heading");
  await expect(heading).toHaveText("Result");
  await showTree(page, '{"a": 1}');
  await expect(heading).toHaveText("Result · Show tree");
  await page.locator("#file-input").setInputFiles(SAMPLE);
  await expect(heading).toHaveText("Result");
});

test("E14 (spec §7): a failed action still clears busy and becomes current", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a": 1,}');
  await page.getByRole("button", { name: "Format JSON" }).click();
  await expect(page.locator("#result")).toContainText("Invalid JSON");
  const format = page.getByRole("button", { name: "Format JSON" });
  await expect(format).toHaveAttribute("aria-current", "true");
  await expect(format).not.toHaveAttribute("aria-busy", "true");
});

test("E10 (AC-10, FR-10): arrows turn, levels have guides, types have colours", async ({
  page,
}) => {
  await page.goto("/");
  await showTree(page, TYPES_JSON);
  const rows = page.getByRole("treeitem");
  const arrow = (i: number) =>
    rows.nth(i).evaluate((el) => {
      const s = getComputedStyle(el, "::before");
      return { content: s.content, transform: s.transform, duration: s.transitionDuration };
    });
  const open = await arrow(0);
  expect(open.content).toBe('"▸"');
  expect(open.transform).not.toBe("none"); // turned down
  const closed = await arrow(5); // "o": object, closed
  expect(closed.transform).toBe("none");
  expect(parseFloat(closed.duration) * 1000).toBeLessThanOrEqual(200);
  const guide = await rows
    .nth(1)
    .evaluate((el) => getComputedStyle(el).backgroundImage.includes("repeating-linear-gradient"));
  expect(guide).toBe(true);
  const colours = await page.evaluate(() =>
    [".key", ".value-string", ".value-number", ".value-boolean", ".value-null"].map(
      (sel) => getComputedStyle(document.querySelector(`#tree-view ${sel}`) as Element).color,
    ),
  );
  expect(new Set(colours).size).toBe(5);
});

test("E12 (AC-12, NFR-1): new colours meet the contrast rule in both themes", async ({ page }) => {
  await page.goto("/");
  for (const scheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const field = await token(page, "--field");
    for (const name of [
      "--tree-key",
      "--tree-string",
      "--tree-number",
      "--tree-boolean",
      "--tree-null",
    ]) {
      expect(contrast(await token(page, name), field), `${scheme} ${name}`).toBeGreaterThanOrEqual(
        4.5,
      );
    }
    // The ring and spinner sit on the toolbar surface (spec 008 FR-1).
    const panel = await token(page, "--md-surface-container");
    expect(
      contrast(await token(page, "--current"), panel),
      `${scheme} ring`,
    ).toBeGreaterThanOrEqual(3);
    expect(
      contrast(await token(page, "--text"), panel),
      `${scheme} spinner`,
    ).toBeGreaterThanOrEqual(3);
  }
});

// 44-pixel controls are a touch-screen rule since spec 012 FR-4; a mouse gets compact sizes.
test.describe("touch screen", () => {
  test.use({ hasTouch: true });

  test("E13 (AC-13, NFR-2): sizes hold and nothing scrolls sideways", async ({ page }) => {
    for (const width of [390, 1280, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const s = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
        font: parseFloat(getComputedStyle(document.body).fontSize),
        heights: Array.from(document.querySelectorAll(".toolbar button, .toolbar .file-label")).map(
          (el) => el.getBoundingClientRect().height,
        ),
      }));
      expect(s.scroll, `${width}`).toBe(s.client);
      // Body text is 14.4 px since spec 013 FR-14 (10% smaller); touch keeps 44 px.
      expect(s.font).toBeGreaterThanOrEqual(14.4);
      for (const h of s.heights) expect(h, `${width}`).toBeGreaterThanOrEqual(44);
    }
  });
});

test("E16 (guardrail): the heading never shows input text", async ({ page }) => {
  await page.goto("/");
  await showTree(page, '{"e16-marker": 1}');
  await expect(page.locator("#result-heading")).not.toContainText("e16-marker");
});

test.describe("with motion on", () => {
  test.use({ reducedMotion: "no-preference" });

  test("E8 (AC-8, FR-8): a ripple from the click point, gone within 500 ms", async ({ page }) => {
    await page.goto("/");
    const format = page.getByRole("button", { name: "Format JSON" });
    const b = await format.boundingBox();
    if (!b) throw new Error("no button");
    await page.mouse.move(b.x + 10, b.y + b.height / 2);
    await page.mouse.down();
    const ripple = format.locator(".ripple");
    await expect(ripple).toHaveCount(1);
    const left = await ripple.evaluate((el) => parseFloat((el as HTMLElement).style.left));
    expect(Math.abs(left - 10)).toBeLessThanOrEqual(2);
    await page.mouse.up();
    await page.waitForTimeout(500);
    await expect(ripple).toHaveCount(0);
  });

  test("E15: screenshots for a person to review", async ({ page }) => {
    const dir = path.resolve("test-results/workspace");
    mkdirSync(dir, { recursive: true });
    for (const scheme of ["dark", "light"] as const) {
      for (const [width, height] of [
        [390, 844],
        [1280, 800],
        [1920, 1080],
      ]) {
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
        await page.goto("/");
        await page.locator("#file-input").setInputFiles(SAMPLE);
        await page.getByRole("button", { name: "Show tree" }).click();
        await page.getByRole("treeitem").first().click();
        await page.getByRole("treeitem").nth(1).click();
        await page.waitForTimeout(400); // let the row fades and arrow turns finish
        await page.screenshot({ path: path.join(dir, `${scheme}-${width}.png`) });
      }
    }
  });
});

test("E8 (FR-8): no ripple with reduced motion", async ({ page }) => {
  await page.goto("/");
  const format = page.getByRole("button", { name: "Format JSON" });
  await format.click();
  await expect(format.locator(".ripple")).toHaveCount(0);
});
