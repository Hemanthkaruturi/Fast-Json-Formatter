// Full screen for the Input and Result panels (spec 011 FR-1 to FR-7, NFR-3; E1 to E9 in
// specs/011-panel-full-screen/evals.md).
import { expect, test, type Page } from "@playwright/test";
import { contrast } from "./contrast";

// By id: while full, the button sits in the top bar, not in its panel (spec 013 FR-7).
const fullButton = (page: Page, panel: "input" | "output") => page.locator(`#${panel}-full-screen`);

const box = async (page: Page, selector: string) => {
  const b = await page.locator(selector).first().boundingBox();
  if (!b) throw new Error(`no box for ${selector}`);
  return b;
};

test("E1 (AC-1): each panel heading has an icon-only Full screen button, at every width", async ({
  page,
}) => {
  for (const size of [
    { width: 1280, height: 800 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/");
    for (const panel of ["input", "output"] as const) {
      const button = fullButton(page, panel);
      await expect(button).toBeVisible();
      await expect(button).toHaveAccessibleName("Full screen");
      await expect(button).toHaveAttribute("title", "Full screen");
      expect((await button.innerText()).trim()).toBe("");
      expect(await button.evaluate((b) => b.closest(".panel-head") !== null)).toBe(true);
    }
  }
});

test("E2 (AC-2): the Result panel fills the window below the pinned toolbar, which still works", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a":1}');
  await fullButton(page, "output").click();
  const toolbar = await box(page, ".toolbar");
  const panel = await box(page, "#output-panel");
  expect(Math.abs(toolbar.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(panel.y - (toolbar.y + toolbar.height))).toBeLessThanOrEqual(16);
  expect(Math.abs(panel.y + panel.height - 800)).toBeLessThanOrEqual(1);
  expect(panel.width).toBeGreaterThanOrEqual(1280 - 1);
  await page.getByRole("button", { name: "Format JSON" }).click();
  await expect(page.locator("#output-text")).toHaveValue('{\n  "a": 1\n}');
});

test("E3 (AC-2): on a scrolled phone page the Input panel fills below the pinned toolbar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await fullButton(page, "input").click();
  const toolbar = await box(page, ".toolbar");
  const panel = await box(page, "#input-panel");
  expect(Math.abs(toolbar.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(panel.y - (toolbar.y + toolbar.height))).toBeLessThanOrEqual(16);
  expect(Math.abs(panel.y + panel.height - 844)).toBeLessThanOrEqual(1);
  const scrollY = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 400);
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);
});

test("E4 (AC-3): the button and Esc both return the panel to its place", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const before = await box(page, "#input-panel");
  const button = fullButton(page, "input");
  await button.click();
  await expect(button).toHaveAccessibleName("Exit full screen");
  await expect(button).toHaveAttribute("title", "Exit full screen");
  await button.click();
  await expect(button).toHaveAccessibleName("Full screen");
  expect(await box(page, "#input-panel")).toEqual(before);
  await button.click();
  await page.keyboard.press("Escape");
  await expect(button).toHaveAccessibleName("Full screen");
  expect(await box(page, "#input-panel")).toEqual(before);
});

test("E5 (AC-4): the panel grows in about 250 ms, and at once with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const panel = page.locator("#output-panel");
  const timing = async () =>
    panel.evaluate((el) => el.getAnimations().map((a) => a.effect?.getTiming().duration));
  await fullButton(page, "output").click();
  const opening = await timing();
  expect(opening).toHaveLength(1);
  expect(Number(opening[0])).toBeGreaterThanOrEqual(200);
  expect(Number(opening[0])).toBeLessThanOrEqual(300);
  await page.keyboard.press("Escape");
  expect(await timing()).toHaveLength(1);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await fullButton(page, "output").click();
  expect(await timing()).toHaveLength(0);
  const full = await box(page, "#output-panel");
  expect(Math.abs(full.y + full.height - 800)).toBeLessThanOrEqual(1);
});

test("bug 002 (AC-2, AC-4): reopening while the panel still shrinks back fills the window", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const button = fullButton(page, "output");
  await button.click();
  await page
    .locator("#output-panel")
    .evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  // Close and reopen in one task, so the reopen surely lands inside the 250 ms shrink.
  await button.evaluate((b: HTMLButtonElement) => {
    b.click();
    b.click();
  });
  await page
    .locator("#output-panel")
    .evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  await expect(page.locator("#output-panel")).not.toHaveClass(/is-leaving/);
  const full = await box(page, "#output-panel");
  expect(Math.abs(full.y + full.height - 800)).toBeLessThanOrEqual(1);
});

test("E6 (AC-5): tree rows, graph view and input cursor are kept", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const text = JSON.stringify({ a: { b: [1, 2, 3] }, c: Array.from({ length: 80 }, (_, i) => i) });
  await page.getByLabel("Paste JSON").fill(text);
  await page.getByRole("button", { name: "Show tree" }).click();
  await page.getByRole("treeitem").first().click();
  await page
    .getByRole("treeitem", { name: /80 items/ })
    .first()
    .click();
  await expect(page.locator('#tree-view [aria-expanded="true"]')).toHaveCount(2);
  const tree = page.locator("#tree-view");
  await tree.evaluate((el) => (el.scrollTop = 120));
  const treeState = () =>
    tree.evaluate((el) => ({
      open: el.querySelectorAll('[aria-expanded="true"]').length,
      scroll: el.scrollTop,
    }));
  const treeBefore = await treeState();
  await fullButton(page, "output").click();
  await page.keyboard.press("Escape");
  expect(await treeState()).toEqual(treeBefore);

  await page.getByRole("button", { name: "Graph" }).click();
  await page.getByRole("button", { name: "Zoom in" }).click();
  await page.getByRole("button", { name: "Zoom in" }).click();
  const world = page.locator(".graph-world");
  const graphBefore = await world.evaluate((el) => el.style.transform);
  await fullButton(page, "output").click();
  expect(await world.evaluate((el) => el.style.transform)).toBe(graphBefore);
  await page.keyboard.press("Escape");
  expect(await world.evaluate((el) => el.style.transform)).toBe(graphBefore);
  await expect(page.getByRole("button", { name: "Graph" })).toHaveAttribute("aria-pressed", "true");

  const input = page.locator("#input-text");
  await input.evaluate((el: HTMLTextAreaElement) => {
    el.focus();
    el.setSelectionRange(5, 5);
  });
  await fullButton(page, "input").click();
  await fullButton(page, "input").click();
  expect(await input.evaluate((el: HTMLTextAreaElement) => [el.value, el.selectionStart])).toEqual([
    text,
    5,
  ]);
});

test("E7 (AC-6): while one panel is full screen the other's button is covered", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const other = await box(page, "#input-panel .full-screen-button");
  await fullButton(page, "output").click();
  const hit = await page.evaluate(
    ([x, y]) =>
      document.elementFromPoint(x, y)?.closest(".full-screen-button")?.closest(".card")?.id,
    [other.x + other.width / 2, other.y + other.height / 2],
  );
  expect(hit).not.toBe("input-panel");
});

test("E8 (AC-7): keyboard opens with Enter or Space and focus stays on the button", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const button = fullButton(page, "output");
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(button).toHaveAccessibleName("Exit full screen");
  await expect(button).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await page.keyboard.press("Space");
  await expect(button).toHaveAccessibleName("Exit full screen");
  await expect(button).toBeFocused();
});

// 44-pixel controls are a touch-screen rule since spec 012 FR-4; a mouse gets compact sizes.
test.describe("touch screen", () => {
  test.use({ hasTouch: true });

  test("E9 (AC-13): the button is 44 px and its icon and the line numbers meet contrast", async ({
    page,
  }) => {
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      const b = await box(page, "#output-panel .full-screen-button");
      expect(b.width).toBeGreaterThanOrEqual(44);
      expect(b.height).toBeGreaterThanOrEqual(44);
      const colours = await page.evaluate(() => {
        const css = (sel: string) => {
          const el = document.querySelector(sel);
          if (!el) throw new Error(`no element for ${sel}`);
          return getComputedStyle(el);
        };
        return {
          icon: css("#output-panel .full-screen-button").color,
          panel: css("#output-panel").backgroundColor,
          number: css(".line-numbers").color,
          field: css(".line-numbers").backgroundColor,
        };
      });
      expect(contrast(colours.icon, colours.panel), scheme).toBeGreaterThanOrEqual(3);
      expect(contrast(colours.number, colours.field), scheme).toBeGreaterThanOrEqual(4.5);
    }
  });
});
