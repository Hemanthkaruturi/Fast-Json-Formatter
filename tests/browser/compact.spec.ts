// Compact layout (spec 012 FR-1 to FR-10, NFR-1, NFR-2; E1 to E11 in
// specs/012-compact-layout/evals.md). The default context has a mouse (fine pointer); touch checks
// run in a context with hasTouch, which the browser reports as a coarse pointer.
import { expect, test, type Page } from "@playwright/test";
import { contrast } from "./contrast";

const box = async (page: Page, selector: string) => {
  const b = await page.locator(selector).first().boundingBox();
  if (!b) throw new Error(`no box for ${selector}`);
  return b;
};

/** Heights and label sizes of every visible control E4 measures. */
const controlSizes = (page: Page) =>
  page.evaluate(() =>
    Array.from(
      document.querySelectorAll(
        ".toolbar button, .segmented span, .file-label, .full-screen-button, .graph-controls button",
      ),
    )
      .filter((el) => el.checkVisibility())
      .map((el) => ({
        name: el.textContent?.trim() || el.getAttribute("aria-label") || el.className,
        height: el.getBoundingClientRect().height,
        font: parseFloat(getComputedStyle(el).fontSize),
      })),
  );

const showGraph = async (page: Page) => {
  await page.getByLabel("Paste JSON").fill('{"a": {"b": 1}, "c": [1, 2]}');
  await page.getByRole("button", { name: "Show tree" }).click();
  await page.getByRole("button", { name: "Graph" }).click();
  await expect(page.locator(".graph-controls button").first()).toBeVisible();
};

// The theme switch is one button since spec 013 FR-5.
test("E1 (AC-1): name and every control share one bar, the theme button at the right end", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".title-bar")).toHaveCount(0);
  const heading = page.getByRole("heading", { level: 1 });
  expect(await heading.evaluate((h) => h.closest(".toolbar") !== null)).toBe(true);
  const name = await heading.boundingBox();
  const centre = (name?.y ?? 0) + (name?.height ?? 0) / 2;
  for (const sel of [
    "#check-button",
    "#format-button",
    "#minify-button",
    "#tree-button",
    "#theme-toggle",
  ]) {
    const b = await page.locator(sel).boundingBox();
    expect(Math.abs((b?.y ?? 0) + (b?.height ?? 0) / 2 - centre), sel).toBeLessThanOrEqual(8);
  }
  const dark = await page.locator("#theme-toggle").boundingBox();
  const toolbar = await box(page, ".toolbar");
  expect(toolbar.x + toolbar.width - ((dark?.x ?? 0) + (dark?.width ?? 0))).toBeLessThanOrEqual(12);
});

test("E2 (AC-2): on a phone the name has its own row above the controls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const name = await page.getByRole("heading", { level: 1 }).boundingBox();
  const tops = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".toolbar button, .toolbar .segmented span"))
      .filter((el) => el.checkVisibility())
      .map((el) => el.getBoundingClientRect().top),
  );
  for (const top of tops) expect(top).toBeGreaterThanOrEqual((name?.y ?? 0) + (name?.height ?? 0));
});

// Spec 013 FR-9 turned the intro footer into a status bar; the privacy note stays in it.
test("E3 (AC-3): the footer is one line and the page does not scroll", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer).toContainText("Stays on this device");
  const m = await footer.evaluate((f) => {
    const s = getComputedStyle(f);
    const r = f.getBoundingClientRect();
    return {
      font: parseFloat(s.fontSize),
      line: parseFloat(s.lineHeight),
      height: r.height,
      bottom: r.bottom,
      scroll: document.documentElement.scrollHeight,
    };
  });
  // 0.875 rem of the 14.4 px root since spec 013 FR-14 (10% smaller).
  expect(m.font).toBeGreaterThanOrEqual(12.6);
  expect(m.height).toBeLessThanOrEqual(m.line * 1.6);
  expect(m.bottom).toBeLessThanOrEqual(800);
  expect(m.scroll).toBeLessThanOrEqual(800);
});

// Spec 013 FR-14 made the mouse sizes 10% smaller: 30-32 px controls with 13 px labels.
test("E4 (AC-4): with a mouse, controls are 30-32 px with 13 px labels", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await showGraph(page);
  const sizes = await controlSizes(page);
  expect(sizes.length).toBeGreaterThan(10);
  for (const s of sizes) {
    expect(s.height, s.name).toBeGreaterThanOrEqual(30);
    expect(s.height, s.name).toBeLessThanOrEqual(32);
    expect(s.font, s.name).toBe(13);
  }
});

test.describe("touch screen", () => {
  test.use({ hasTouch: true });

  test("E4 (AC-4): with touch, controls stay at least 44 px high", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
    await showGraph(page);
    for (const s of await controlSizes(page)) expect(s.height, s.name).toBeGreaterThanOrEqual(44);
  });
});

test("E5 (AC-5): panel padding is about 12 px and the gaps are at most 12 px", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const m = await page.evaluate(() => {
    const css = (sel: string) => getComputedStyle(document.querySelector(sel) as Element);
    const rect = (sel: string) => (document.querySelector(sel) as Element).getBoundingClientRect();
    return {
      // Since spec 013 FR-6 the heading row holds the padding and the code areas are flush.
      padding: ["paddingRight", "paddingLeft"].map((p) =>
        parseFloat(css("#input-panel .panel-head")[p as "paddingLeft"]),
      ),
      gap: parseFloat(css(".workspace").columnGap),
      barToPanel: rect("#input-panel").top - rect(".toolbar").bottom,
      side: rect(".toolbar").left,
    };
  });
  for (const p of m.padding) {
    expect(p).toBeGreaterThanOrEqual(10);
    expect(p).toBeLessThanOrEqual(14);
  }
  expect(m.gap).toBeLessThanOrEqual(12);
  expect(m.barToPanel).toBeLessThanOrEqual(12);
  expect(m.side).toBeLessThanOrEqual(12);
});

test("E6 (AC-6): the Tree / Graph switch sits in the Result heading row", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page.locator("#view-switch")).toBeHidden();
  await page.getByLabel("Paste JSON").fill('{"a":1}');
  await page.getByRole("button", { name: "Show tree" }).click();
  await expect(page.locator("#view-switch")).toBeVisible();
  expect(
    await page
      .locator("#view-switch")
      .evaluate((s) => s.parentElement?.matches("#output-panel .panel-head")),
  ).toBe(true);
  const heading = await box(page, "#result-heading");
  const sw = await box(page, "#view-switch");
  const full = await box(page, "#output-panel .full-screen-button");
  expect(sw.x).toBeGreaterThan(heading.x + heading.width);
  expect(sw.x + sw.width).toBeLessThanOrEqual(full.x);
  for (const b of [heading, full]) {
    expect(Math.abs(b.y + b.height / 2 - (sw.y + sw.height / 2))).toBeLessThanOrEqual(4);
  }
  const input = await Promise.all(
    ["#input-heading", "#input-panel .file-label", "#input-panel .full-screen-button"].map((s) =>
      box(page, s),
    ),
  );
  const mid = input[0].y + input[0].height / 2;
  for (const b of input) expect(Math.abs(b.y + b.height / 2 - mid)).toBeLessThanOrEqual(4);
});

test("E7 (AC-7): no visible Paste JSON label; it is the box's name and placeholder", async ({
  page,
}) => {
  await page.goto("/");
  const label = await box(page, "label[for='input-text']");
  expect(label.width * label.height).toBeLessThanOrEqual(1);
  const input = page.getByRole("textbox", { name: "Paste JSON" });
  await expect(input).toHaveCount(1);
  await expect(input).toHaveAttribute("placeholder", "Paste JSON");
});

test("E8 (AC-8): in full screen the one top bar is pinned and the panel fills the rest", async ({
  page,
}) => {
  for (const size of [
    { width: 1280, height: 800 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/");
    await page.locator("#output-panel .full-screen-button").click();
    const toolbar = await box(page, ".toolbar");
    const panel = await box(page, "#output-panel");
    expect(Math.abs(toolbar.y)).toBeLessThanOrEqual(1);
    await expect(page.locator(".toolbar h1")).toBeVisible();
    expect(Math.abs(panel.y + panel.height - size.height)).toBeLessThanOrEqual(1);
  }
});

// Code text shrank with the page by 10% in spec 013 FR-14: 0.95 rem is 13.68 px, 1 rem 14.4 px.
test("E9 (AC-9): code text keeps its rem size", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a": 1}');
  await page.getByRole("button", { name: "Format JSON" }).click();
  const fonts = await page.evaluate(() => {
    const size = (sel: string) =>
      parseFloat(getComputedStyle(document.querySelector(sel) as Element).fontSize);
    return {
      input: size("#input-text"),
      output: size("#output-text"),
      numbers: size(".line-numbers"),
    };
  });
  for (const [name, px] of Object.entries(fonts)) expect(px, name).toBeCloseTo(13.68, 1);
  await page.getByRole("button", { name: "Show tree" }).click();
  const row = page.locator(".tree [role='treeitem']").first();
  expect(await row.evaluate((r) => parseFloat(getComputedStyle(r).fontSize))).toBeCloseTo(14.4, 1);
  await page.getByRole("button", { name: "Graph" }).click();
  const graphBox = page.locator(".graph-box").first();
  expect(await graphBox.evaluate((b) => parseFloat(getComputedStyle(b).fontSize))).toBeCloseTo(
    12.24,
    1,
  );
});

test("E10 (AC-10): at 1440 × 900 the input box starts within 120 px of the top", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const input = await box(page, ".editor");
  expect(input.y).toBeLessThanOrEqual(120);
});

test("E11 (AC-11): footer contrast in both themes, and no sideways scroll", async ({ page }) => {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/");
    const c = await page.locator("footer").evaluate((f) => ({
      text: getComputedStyle(f).color,
      background: getComputedStyle(document.body).backgroundColor,
    }));
    expect(contrast(c.text, c.background), scheme).toBeGreaterThanOrEqual(4.5);
  }
  for (const width of [390, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const m = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(m.scroll, `${width}`).toBe(m.client);
  }
});
