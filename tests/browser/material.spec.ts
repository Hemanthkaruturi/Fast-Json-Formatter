// The Material 3 theme (spec 008; E1 to E14 in specs/008-material-theme/evals.md).
import { mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { contrast } from "./contrast";

const FONTS = path.resolve(__dirname, "../../src/pages/fonts");
const SAMPLE = path.resolve(__dirname, "../data/sample-10000-records.json");

/** FR-1's colours, as the browser reports them. */
const ROLES = {
  light: {
    surface: "rgb(248, 250, 253)",
    container: "rgb(255, 255, 255)",
    primary: "rgb(11, 87, 208)",
    secondary: "rgb(194, 231, 255)",
    outline: "rgb(116, 119, 117)",
  },
  dark: {
    surface: "rgb(19, 19, 20)",
    container: "rgb(30, 31, 32)",
    primary: "rgb(168, 199, 250)",
    secondary: "rgb(0, 74, 119)",
    outline: "rgb(142, 145, 143)",
  },
} as const;

const token = (page: Page, name: string) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);

const css = (page: Page, selector: string, prop: string, pseudo?: string) =>
  page
    .locator(selector)
    .first()
    .evaluate(
      (el, [p, ps]) => getComputedStyle(el, ps || null).getPropertyValue(p as string),
      [prop, pseudo ?? ""],
    );

test("E1 (AC-1, FR-1): Material colours in both themes", async ({ page }) => {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/");
    const r = ROLES[scheme];
    await expect(page.locator("body")).toHaveCSS("background-color", r.surface);
    await expect(page.locator("#input-panel")).toHaveCSS("background-color", r.container);
    for (const edged of ["#input-panel", "#output-panel", ".toolbar"]) {
      await expect(page.locator(edged)).toHaveCSS("border-top-width", "0px");
    }
    await expect(page.locator("#check-button")).toHaveCSS("background-color", r.primary);
    await expect(page.locator("#format-button")).toHaveCSS("background-color", r.secondary);
    await expect(page.locator("#input-text")).toHaveCSS("border-top-color", r.outline);
    await expect(page.locator(".segmented").first()).toHaveCSS("border-top-color", r.outline);
  }
});

test("E1 (AC-1, FR-11): the current action has one 2 px primary ring", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a": 1}');
  await page.getByRole("button", { name: "Check JSON" }).click();
  await expect(page.locator("#check-button")).toHaveClass(/is-current/);
  await page.mouse.move(0, 0); // hover adds its own shadow
  await expect(page.locator("#check-button")).toHaveCSS(
    "box-shadow",
    `${ROLES.light.primary} 0px 0px 0px 2px`,
  );
});

test("E2 (AC-2, FR-2, NFR-2): Roboto from this site, no Inter, fonts within 120 KB", async ({
  page,
  baseURL,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check("16px Roboto"))).toBe(true);
  expect(requests.some((u) => /inter/i.test(u))).toBe(false);
  const origin = new URL(baseURL ?? "http://localhost:4173").origin;
  for (const url of requests) expect(new URL(url).origin, url).toBe(origin);
  const total = readdirSync(FONTS)
    .filter((f) => f.endsWith(".woff2"))
    .reduce((sum, f) => sum + statSync(path.join(FONTS, f)).size, 0);
  expect(total).toBeLessThanOrEqual(120 * 1024);
});

test("E3 (AC-3, FR-3): filled, tonal and outlined buttons with icons and unchanged names", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  for (const name of ["Check JSON", "Format JSON", "Minify JSON", "Show tree"]) {
    const button = page.getByRole("button", { name, exact: true });
    await expect(button).toHaveCount(1);
    const icon = button.locator('svg[aria-hidden="true"]');
    await expect(icon).toHaveCount(1);
    expect((await icon.boundingBox())?.width).toBe(18);
  }
  await expect(page.locator(".file-label")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(page.locator(".file-label")).toHaveCSS("border-top-width", "1px");
  await expect(page.locator(".file-label svg[aria-hidden='true']")).toHaveCount(1);
});

test("E4 (AC-4, FR-4): the chosen segment is filled and shows a check", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("radio", { name: "4 spaces" }).check();
  const chosen = page.locator('input[value="4"] + span');
  await expect(chosen).toHaveCSS("background-color", ROLES.light.secondary);
  await expect(chosen.locator(".check")).toBeVisible();
  await expect(page.locator('input[value="2"] + span .check')).toBeHidden();
  await page.getByRole("button", { name: "Light" }).click();
  await expect(page.locator("#theme-light .check")).toBeVisible();
  await expect(page.locator("#theme-dark .check")).toBeHidden();
});

test("E6 (AC-6, FR-6): state layers of 8% on hover, 10% on focus and press", async ({ page }) => {
  await page.goto("/");
  const format = page.getByRole("button", { name: "Format JSON" });
  const layer = () => css(page, "#format-button", "opacity", "::before");
  await format.hover();
  await expect.poll(layer).toBe("0.08");
  await page.mouse.move(0, 0);
  await format.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab"); // keyboard focus, so :focus-visible applies
  await expect.poll(layer).toBe("0.1");
  await format.hover();
  await page.mouse.down();
  await expect.poll(layer).toBe("0.1");
  await page.mouse.up();

  await page.getByLabel("Paste JSON").fill('{"a": 1}');
  await page.getByRole("button", { name: "Show tree" }).click();
  const row = page.getByRole("treeitem").first();
  await row.hover();
  const bg = await row.evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(bg).toMatch(/0\.08\)$/);
});

test("E7 (AC-7, FR-8): a snackbar repeats the result for about 4 s; none for a drawn tree", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"name": "Ada"}');
  await page.getByRole("button", { name: "Format JSON" }).click();
  const snackbar = page.locator("#snackbar");
  await expect(snackbar).toHaveClass(/is-shown/);
  await expect(snackbar).toHaveText(/^Formatted\. Size:/);
  await expect(snackbar).toHaveAttribute("aria-hidden", "true");
  await page.clock.runFor(3500);
  await expect(snackbar).toHaveClass(/is-shown/);
  await page.clock.runFor(1000);
  await expect(snackbar).not.toHaveClass(/is-shown/);

  await page.getByRole("button", { name: "Show tree" }).click();
  await expect(page.getByRole("treeitem")).toHaveCount(1);
  await expect(snackbar).not.toHaveClass(/is-shown/);
});

test("E12 (spec §7, FR-8): an error shows in the snackbar", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a": 1,}');
  await page.getByRole("button", { name: "Check JSON" }).click();
  await expect(page.locator("#snackbar")).toHaveText(/^Invalid JSON\. Line 1, column 9/);
});

test("E8 (AC-8, FR-9): no glow and no floating", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  expect(await css(page, "body", "background-image", "::before")).toBe("none");
  const names = await page.evaluate(() =>
    document.getAnimations().map((a) => (a as CSSAnimation).animationName),
  );
  expect(names).not.toContain("aurora-drift");
  expect(names).not.toContain("float");
});

test("E9 (AC-9, FR-10): the file button sits in the input panel header", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page.locator("#input-panel .panel-head .file-label")).toBeVisible();
  await expect(page.locator(".toolbar input[type='file']")).toHaveCount(0);
  await page.locator("#file-input").setInputFiles(SAMPLE);
  await expect(page.locator("#input-panel .panel-head #file-name")).toHaveText(
    "sample-10000-records.json",
  );
});

test("E10 (AC-10, NFR-1): Material colour pairs meet the contrast rule", async ({ page }) => {
  await page.goto("/");
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const t = async (n: string) => token(page, n);
    const surface = await t("--md-surface");
    const container = await t("--md-surface-container");
    const field = await t("--md-field");
    const pairs: [string, string, number, string][] = [
      [await t("--md-on-surface"), surface, 4.5, "text on surface"],
      [await t("--md-on-surface"), container, 4.5, "text on card"],
      [await t("--md-on-surface-variant"), container, 4.5, "muted on card"],
      [await t("--md-on-primary"), await t("--md-primary"), 4.5, "filled button"],
      [
        await t("--md-on-secondary-container"),
        await t("--md-secondary-container"),
        4.5,
        "tonal button",
      ],
      [await t("--md-primary"), container, 4.5, "outlined button text"],
      [await t("--md-inverse-on-surface"), await t("--md-inverse-surface"), 4.5, "snackbar"],
      [await t("--md-success"), container, 4.5, "valid"],
      [await t("--md-error"), container, 4.5, "error"],
      [await t("--md-warning"), container, 4.5, "warning"],
      [await t("--md-outline"), field, 3, "text-box border"],
      [await t("--md-primary"), container, 3, "focus and current ring"],
    ];
    for (const name of [
      "--tree-key",
      "--tree-string",
      "--tree-number",
      "--tree-boolean",
      "--tree-null",
    ]) {
      pairs.push([await t(name), field, 4.5, name]);
    }
    for (const [fg, bg, min, label] of pairs) {
      expect(contrast(fg, bg), `${scheme} ${label}`).toBeGreaterThanOrEqual(min);
    }
  }
});

test.describe("with motion on", () => {
  test.use({ reducedMotion: "no-preference" });

  test("E5 (AC-5, FR-5, FR-7): shadows rise on hover; ripples on a segment and the file button", async ({
    page,
  }) => {
    await page.goto("/");
    const card = page.locator("#output-panel");
    const rest = await card.evaluate((el) => getComputedStyle(el).boxShadow);
    await card.hover();
    await expect.poll(() => card.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe(rest);

    for (const selector of ['input[value="tab"] + span', ".file-label"]) {
      const target = page.locator(selector);
      const b = await target.boundingBox();
      if (!b) throw new Error(`no box for ${selector}`);
      await page.mouse.move(b.x + 8, b.y + b.height / 2);
      await page.mouse.down();
      const ripple = target.locator(".ripple");
      await expect(ripple, selector).toHaveCount(1);
      const left = await ripple.evaluate((el) => parseFloat((el as HTMLElement).style.left));
      expect(Math.abs(left - 8)).toBeLessThanOrEqual(2);
      await page.mouse.up();
      await page.waitForTimeout(450);
      await expect(ripple, selector).toHaveCount(0);
      await page.keyboard.press("Escape"); // closes the file dialog the press may have opened
    }
  });

  test("E13: screenshots for a person to review", async ({ page }) => {
    const dir = path.resolve("test-results/material");
    mkdirSync(dir, { recursive: true });
    for (const scheme of ["light", "dark"] as const) {
      for (const [width, height] of [
        [390, 844],
        [1280, 800],
        [1920, 1080],
      ]) {
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
        await page.goto("/");
        await page
          .getByLabel("Paste JSON")
          .fill('{"name": "Ada", "age": 36, "active": true, "spouse": null, "tags": ["x", "y"]}');
        await page.getByRole("button", { name: "Format JSON" }).click();
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(dir, `${scheme}-${width}.png`) });
      }
    }
  });
});

test("E5 (FR-7): no ripple with reduced motion", async ({ page }) => {
  await page.goto("/");
  await page.locator('input[value="tab"] + span').click();
  await expect(page.locator(".ripple")).toHaveCount(0);
});
