// What remains of spec 006 after spec 008 replaced its look: the result fade, the 50-row tree limit,
// the theme fade and the sizes (E5 fade part, E7, E12, E13 in specs/006-aurora-glass/evals.md). The
// glow, glass, gradient, Inter and floating checks were retired with spec 008 (FR-1 to FR-9), which
// tests their replacements in material.spec.ts.
import path from "node:path";
import { expect, test } from "@playwright/test";

const SAMPLE = path.resolve(__dirname, "../data/sample-10000-records.json");

// 44-pixel controls are a touch-screen rule since spec 012 FR-4; a mouse gets compact sizes.
test.describe("touch screen", () => {
  test.use({ hasTouch: true });

  test("E12 (AC-12, NFR-4): no sideways scroll, text 14.4 px, buttons 44 px at each width", async ({
    page,
  }) => {
    for (const width of [390, 1280, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const sizes = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
        font: parseFloat(getComputedStyle(document.body).fontSize),
        // Hidden buttons (such as the Tree / Graph switch before a tree, spec 009) take no space.
        buttons: Array.from(document.querySelectorAll("button"))
          .filter((b) => b.checkVisibility())
          .map((b) => b.getBoundingClientRect().height),
      }));
      expect(sizes.scroll, `${width}`).toBe(sizes.client);
      // Body text is 14.4 px since spec 013 FR-14 (10% smaller); touch keeps 44 px buttons.
      expect(sizes.font).toBeGreaterThanOrEqual(14.4);
      for (const h of sizes.buttons) expect(h, `${width}`).toBeGreaterThanOrEqual(44);
    }
  });
});

test.describe("with motion on", () => {
  test.use({ reducedMotion: "no-preference" });

  test("E5 (AC-5, FR-5): every new result fades in", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel("Paste JSON").fill('{"a": 1}');
    for (let round = 0; round < 2; round += 1) {
      await page.getByRole("button", { name: "Format JSON" }).click();
      // The work starts after the busy mark is drawn (spec 007 FR-7), so wait for the fade to begin.
      // A successful Format shows only its output, which fades in (spec 013 FR-11).
      const fade = () =>
        page.locator("#output-area").evaluate((el) =>
          el.getAnimations().map((a) => ({
            name: (a as CSSAnimation).animationName,
            ms: Number(a.effect?.getTiming().duration),
          })),
        );
      await expect.poll(fade, { message: `round ${round}` }).toContainEqual({
        name: "appear",
        ms: 260,
      });
      // Let this fade end, so the next round can only pass on a new one.
      await expect.poll(fade).toEqual([]);
    }
  });

  test("E7 (AC-7, FR-7): at most 50 tree rows animate in", async ({ page }) => {
    await page.goto("/");
    await page.locator("#file-input").setInputFiles(SAMPLE);
    await page.getByRole("button", { name: "Show tree" }).click();
    await page.getByRole("treeitem").first().click();
    await expect(page.getByRole("treeitem")).toHaveCount(10001);
    const names = await page
      .getByRole("treeitem")
      .evaluateAll((rows) => rows.map((r) => getComputedStyle(r).animationName));
    expect(names.slice(0, 50).every((n) => n === "appear")).toBe(true);
    expect(names.slice(50).every((n) => n === "none")).toBe(true);
  });

  test("E13 (FR-5): the theme change fades colours within 300 ms", async ({ page }) => {
    await page.goto("/");
    const t = await page.evaluate(() => {
      const s = getComputedStyle(document.body);
      return { prop: s.transitionProperty, dur: s.transitionDuration };
    });
    const props = t.prop.split(",").map((p) => p.trim());
    const durs = t.dur.split(",").map((d) => parseFloat(d));
    const i = props.indexOf("background-color");
    expect(i).toBeGreaterThanOrEqual(0);
    expect(durs[i] * 1000).toBeLessThanOrEqual(300);
  });
});
