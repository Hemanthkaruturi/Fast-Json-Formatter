// The aurora glass look and its motion (spec 006; E1 to E16 in specs/006-aurora-glass/evals.md).
import { mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const SAMPLE = path.resolve(__dirname, "../data/sample-10000-records.json");
const FONTS = path.resolve(__dirname, "../../src/pages/fonts");

type Rgba = [number, number, number, number];

/** Parses "#rrggbb", "rgb(...)" or "rgba(...)". */
function parse(value: string): Rgba {
  const v = value.trim();
  if (v.startsWith("#")) {
    const n = parseInt(v.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const [r, g, b, a] = (v.match(/[\d.]+/g) ?? []).map(Number);
  return [r, g, b, a ?? 1];
}

/** Lays `top` over the opaque `bottom`. */
function over(top: Rgba, bottom: Rgba): Rgba {
  const a = top[3];
  return [0, 1, 2].map((i) => top[i] * a + bottom[i] * (1 - a)).concat(1) as Rgba;
}

function luminance([r, g, b]: Rgba): number {
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: Rgba, b: Rgba): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Reads CSS variables from the page root. */
async function tokens(page: Page, names: string[]): Promise<Record<string, Rgba>> {
  const values = await page.evaluate(
    (list) =>
      list.map((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim()),
    names,
  );
  return Object.fromEntries(names.map((n, i) => [n, parse(values[i])]));
}

const pseudo = (page: Page, which: "::before" | "::after", prop: string) =>
  page.evaluate(([w, p]) => getComputedStyle(document.body, w).getPropertyValue(p), [which, prop]);

const cardStyle = (page: Page, prop: string) =>
  page
    .locator(".card")
    .first()
    .evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

test("E1 (AC-1, FR-1): violet and teal glow over the dark and the pale base", async ({ page }) => {
  for (const [scheme, base] of [
    ["dark", "rgb(11, 10, 20)"],
    ["light", "rgb(245, 244, 251)"],
  ] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/");
    await expect(page.locator("body")).toHaveCSS("background-color", base);
    const glow = (await pseudo(page, "::before", "background-image")) as string;
    expect(glow, scheme).toContain("139, 92, 246");
    expect(glow, scheme).toContain("20, 184, 166");
  }
});

test("E2 (AC-2, FR-2): the panels are frosted glass", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  for (const card of await page.locator(".card").all()) {
    const style = await card.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        background: s.backgroundColor,
        filter: s.backdropFilter,
        radius: s.borderTopLeftRadius,
        border: s.borderTopWidth,
      };
    });
    expect(parse(style.background)[3]).toBeLessThan(1);
    expect(style.filter).toContain("blur");
    expect(style.radius).toBe("20px");
    expect(style.border).toBe("1px");
  }
});

test("E3 (AC-3, FR-3): pill buttons, one gradient, joined pill controls", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const gradient = [];
  for (const button of await page.locator(".actions button").all()) {
    const s = await button.evaluate((el) => {
      const c = getComputedStyle(el);
      return {
        radius: parseFloat(c.borderTopLeftRadius),
        height: el.getBoundingClientRect().height,
        image: c.backgroundImage,
        name: el.textContent,
      };
    });
    expect(s.radius, s.name ?? "").toBeGreaterThanOrEqual(s.height / 2);
    if (s.image.includes("linear-gradient")) gradient.push(s.name);
  }
  expect(gradient).toEqual(["Check JSON"]);
  for (const group of [".indent-choice .segmented", ".theme-switch"]) {
    const radius = await page
      .locator(group)
      .evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius));
    expect(radius, group).toBeGreaterThanOrEqual(22);
  }
  const chosen = await page
    .locator('input[name="indent"]:checked + span')
    .evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(parse(chosen)[3], "chosen indent is filled").toBeGreaterThan(0);
});

test("E4, E16 (AC-4, FR-4): Inter comes from this site and nothing loads from elsewhere", async ({
  page,
  baseURL,
}) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.fonts.check("16px Inter"))).toBe(true);
  expect(requests.some((u) => u.endsWith("/fonts/InterVariable-latin.woff2"))).toBe(true);
  const origin = new URL(baseURL ?? "http://localhost:4173").origin;
  for (const url of requests) expect(new URL(url).origin, url).toBe(origin);
});

test("E9 (AC-9, FR-9): without blur the panels are solid and readable", async ({ page }) => {
  await page.goto("/");
  const fallback = await page.evaluate(() => {
    for (const sheet of Array.from(document.styleSheets)) {
      for (const rule of Array.from(sheet.cssRules)) {
        if (rule instanceof CSSSupportsRule && rule.conditionText.startsWith("not")) {
          const inner = rule.cssRules[0] as CSSStyleRule;
          return { selector: inner.selectorText, background: inner.style.background };
        }
      }
    }
    return null;
  });
  expect(fallback?.selector).toBe(".card");
  expect(fallback?.background).toBe("var(--panel-solid)");
  for (const scheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const t = await tokens(page, ["--panel-solid", "--text", "--muted"]);
    expect(t["--panel-solid"][3]).toBe(1);
    expect(contrast(t["--muted"], t["--panel-solid"]), scheme).toBeGreaterThanOrEqual(4.5);
  }
});

test("E10 (AC-10, NFR-1): text and controls meet the contrast rule on glass over the glow", async ({
  page,
}) => {
  await page.goto("/");
  for (const scheme of ["dark", "light"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const t = await tokens(page, [
      "--bg",
      "--panel",
      "--text",
      "--muted",
      "--valid",
      "--error",
      "--warning",
      "--control-border",
      "--focus",
      "--accent",
      "--accent-2",
    ]);
    // Worst case: the panel sits right over a glow colour at full strength.
    for (const glow of [t["--accent"], t["--accent-2"]]) {
      const panel = over(t["--panel"], glow);
      for (const name of ["--text", "--muted", "--valid", "--error", "--warning"]) {
        expect(contrast(t[name], panel), `${scheme} ${name}`).toBeGreaterThanOrEqual(4.5);
      }
      for (const name of ["--control-border", "--focus"]) {
        expect(contrast(t[name], panel), `${scheme} ${name}`).toBeGreaterThanOrEqual(3);
      }
    }
  }
});

test("E11 (AC-11, NFR-2): the font files total 150 KB or less", () => {
  const files = readdirSync(FONTS).filter((f) => f.endsWith(".woff2"));
  expect(files.length).toBeGreaterThan(0);
  const total = files.reduce((sum, f) => sum + statSync(path.join(FONTS, f)).size, 0);
  expect(total).toBeLessThanOrEqual(150 * 1024);
});

test("E12 (AC-12, NFR-4): no sideways scroll, text 16 px, buttons 44 px at each width", async ({
  page,
}) => {
  for (const width of [390, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const sizes = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
      font: parseFloat(getComputedStyle(document.body).fontSize),
      buttons: Array.from(document.querySelectorAll("button")).map(
        (b) => b.getBoundingClientRect().height,
      ),
    }));
    expect(sizes.scroll, `${width}`).toBe(sizes.client);
    expect(sizes.font).toBeGreaterThanOrEqual(16);
    for (const h of sizes.buttons) expect(h, `${width}`).toBeGreaterThanOrEqual(44);
  }
});

test.describe("with motion on", () => {
  test.use({ reducedMotion: "no-preference" });

  test("E5 (AC-5, FR-5): the glow drifts, panels float, buttons lift, results fade in", async ({
    page,
  }) => {
    await page.goto("/");
    // An alternating animation runs there and back, so one cycle is twice the duration.
    expect(
      parseFloat(await pseudo(page, "::before", "animation-duration")) * 2,
    ).toBeGreaterThanOrEqual(20);
    expect(await pseudo(page, "::before", "animation-name")).toBe("aurora-drift");
    for (const card of await page.locator(".card").all()) {
      const cycle =
        (await card.evaluate((el) => parseFloat(getComputedStyle(el).animationDuration))) * 2;
      expect(cycle).toBeGreaterThanOrEqual(6);
      expect(cycle).toBeLessThanOrEqual(10);
    }
    expect(await cardStyle(page, "animation-name")).toBe("float");

    const check = page.getByRole("button", { name: "Check JSON" });
    await page.evaluate(() => document.fonts.ready);
    await check.hover({ force: true });
    const lift = () => check.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);
    await expect.poll(lift).toBeLessThanOrEqual(-1);
    expect(await lift()).toBeGreaterThanOrEqual(-3);

    await page.getByLabel("Paste JSON").fill('{"a": 1}');
    for (let round = 0; round < 2; round += 1) {
      await page.getByRole("button", { name: "Format JSON" }).click({ force: true });
      const fade = await page.locator("#result").evaluate((el) =>
        el.getAnimations().map((a) => ({
          name: (a as CSSAnimation).animationName,
          ms: Number(a.effect?.getTiming().duration),
        })),
      );
      expect(fade, `round ${round}`).toContainEqual({ name: "appear", ms: 260 });
    }
  });

  test("E7 (AC-7, FR-7): at most 50 tree rows animate in", async ({ page }) => {
    await page.goto("/");
    await page.locator("#file-input").setInputFiles(SAMPLE);
    await page.getByRole("button", { name: "Show tree" }).click({ force: true });
    await page.getByRole("treeitem").first().click({ force: true });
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

  test("E14: screenshots for a person to review, both themes, three widths", async ({ page }) => {
    const dir = path.resolve("test-results/aurora");
    mkdirSync(dir, { recursive: true });
    for (const scheme of ["dark", "light"] as const) {
      for (const width of [390, 1280, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: scheme });
        await page.goto("/");
        await page
          .getByLabel("Paste JSON")
          .fill('{"name": "Ada", "tags": ["x", "y"], "score": 1.0}');
        await page.getByRole("button", { name: "Format JSON" }).click({ force: true });
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(dir, `${scheme}-${width}.png`), fullPage: true });
      }
    }
  });
});

test("E6 (AC-6, FR-6): with less motion asked, the glow and panels stand still", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await pseudo(page, "::before", "animation-name")).toBe("none");
  expect(await pseudo(page, "::after", "animation-name")).toBe("none");
  expect(await cardStyle(page, "animation-name")).toBe("none");
  const hover = await page
    .getByRole("button", { name: "Check JSON" })
    .evaluate((el) => getComputedStyle(el).transitionProperty);
  expect(hover).toContain("transform");
});
