// The graph view (spec 009; E3 to E17 in specs/009-graph-view/evals.md). E1 and E2 are Rust tests.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { contrast } from "./contrast";

const SAMPLE = path.resolve(__dirname, "../data/sample-10000-records.json");
const SMALL = '[{"id": 1, "name": "Ada", "tags": ["x"]}, {"id": 2}]';

const HEADERS = {
  light: {
    object: ["rgb(255, 239, 194)", "rgb(38, 26, 0)"],
    array: ["rgb(255, 216, 228)", "rgb(49, 17, 29)"],
  },
  dark: {
    object: ["rgb(87, 69, 0)", "rgb(255, 239, 194)"],
    array: ["rgb(99, 59, 72)", "rgb(255, 216, 228)"],
  },
} as const;

async function showGraph(page: Page, text: string | null) {
  if (text === null) {
    await page.locator("#file-input").setInputFiles(SAMPLE);
  } else {
    await page.getByLabel("Paste JSON").fill(text);
  }
  await page.getByRole("button", { name: "Show tree" }).click();
  await page.getByRole("button", { name: "Graph", exact: true }).click();
  await expect(page.locator(".graph-box").first()).toBeVisible();
}

const box = (page: Page, head: string) =>
  page.locator(".graph-box").filter({ has: page.locator(".graph-head", { hasText: head }) });

const lines = (page: Page, head: string) =>
  box(page, head).locator(".graph-list > li").allTextContents();

/** A locator's box on screen; a missing box fails the test. */
async function rect(locator: Locator) {
  const r = await locator.boundingBox();
  if (!r) throw new Error(`no box for ${locator}`);
  return r;
}

/** The world's translate and scale, from its transform. */
async function worldPlace(page: Page) {
  const t = await page.locator(".graph-world").evaluate((el) => el.style.transform);
  const [x, y, s] = (t.match(/-?[\d.]+/g) ?? []).map(Number);
  return { x, y, s };
}

test("E3 (AC-1, FR-1): the switch shows after a tree, Graph shows the graph, Show tree resets", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill(SMALL);
  await page.getByRole("button", { name: "Show tree" }).click();
  const tree = page.getByRole("button", { name: "Tree", exact: true });
  const graph = page.getByRole("button", { name: "Graph", exact: true });
  await expect(tree).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("treeitem").first().click(); // open the top row of the tree
  await graph.click();
  await expect(page.locator("#graph-view")).toBeVisible();
  await expect(page.locator("#tree-view")).toBeHidden();
  await tree.click();
  await expect(page.getByRole("treeitem")).toHaveCount(3); // the tree as it was left
  await graph.click();
  await expect(page.locator(".graph-box")).toHaveCount(4); // drawn once, kept
  await page.getByRole("button", { name: "Show tree" }).click();
  await expect(tree).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#graph-view")).toBeHidden();
});

test("E4 (AC-1, FR-1): no switch without a tree", async ({ page }) => {
  await page.goto("/");
  for (const text of ['{"a": 1,}', ""]) {
    await page.getByLabel("Paste JSON").fill(text);
    await page.getByRole("button", { name: "Show tree" }).click();
    await expect(page.locator("#result")).not.toBeEmpty();
    await expect(page.locator("#view-switch")).toBeHidden();
  }
});

test("E5 (AC-2, FR-2 to FR-4): boxes, lines, places", async ({ page }) => {
  await page.goto("/");
  await showGraph(page, SMALL);
  await expect(page.locator(".graph-box")).toHaveCount(4);
  expect(await lines(page, "[2]")).toEqual(["0 {3}", "1 {1}"]);
  expect(await lines(page, "0 {3}")).toEqual(["id: 1", 'name: "Ada"', "tags [1]"]);
  expect(await lines(page, "tags [1]")).toEqual(['0: "x"']);
  await expect(page.locator(".graph-links path")).toHaveCount(3);
  const rects = await page
    .locator(".graph-box")
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
  for (let i = 0; i < rects.length; i += 1) {
    for (let j = i + 1; j < rects.length; j += 1) {
      const [a, b] = [rects[i], rects[j]];
      const apart =
        a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
      expect(apart, `boxes ${i} and ${j} overlap`).toBe(true);
    }
  }
  const right = async (head: string) => await rect(box(page, head));
  expect((await right("0 {3}")).x).toBeGreaterThan((await right("[2]")).x + 100);
  expect((await right("tags [1]")).x).toBeGreaterThan((await right("0 {3}")).x + 100);
});

test("E6 (FR-3): a simple top value, empty, repeated keys, long text", async ({ page }) => {
  await page.goto("/");
  await showGraph(page, "5");
  await expect(page.locator(".graph-box")).toHaveText("5");
  await showGraph(page, "{}");
  expect(await lines(page, "{0}")).toEqual(["empty"]);
  await showGraph(page, '{"id": 1, "id": 2}');
  // The same repeat note as the tree (spec 004 FR-6): the tree marks the later entry.
  await page.getByRole("button", { name: "Tree", exact: true }).click();
  await page.getByRole("treeitem").first().click();
  const marks = await page.locator("#tree-view .repeat").count();
  expect(marks).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Graph", exact: true }).click();
  await expect(page.locator(".graph-box .repeat")).toHaveCount(marks);
  await showGraph(page, JSON.stringify({ long: "a".repeat(200) }));
  expect((await lines(page, "{1}"))[0]).toBe(`long: "${"a".repeat(80)}…`);
});

test("E7 (AC-3, FR-5): a dot closes and opens its box; Enter does too", async ({ page }) => {
  await page.goto("/");
  await showGraph(page, SMALL);
  const dot = page.getByRole("button", { name: "Close 0" });
  await dot.click();
  await expect(page.locator(".graph-box")).toHaveCount(2);
  await expect(page.locator(".graph-links path")).toHaveCount(1);
  const open = page.getByRole("button", { name: "Open 0" });
  await expect(open).toHaveAttribute("aria-expanded", "false");
  await open.click();
  await expect(page.locator(".graph-box")).toHaveCount(3); // "tags" stays closed until opened
  await page.getByRole("button", { name: "Close 0" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".graph-box")).toHaveCount(2);
});

test("E8 (AC-4, FR-6): 20 children, then + N more", async ({ page }) => {
  await page.goto("/");
  await showGraph(page, null);
  const top = box(page, "[10000]");
  await expect(top.locator(".graph-list > li")).toHaveCount(21);
  await expect(top.locator(".graph-more")).toHaveText("+ 9980 more");
  await top.locator(".graph-more").click();
  await expect(top.locator(".graph-list > li")).toHaveCount(41);
  await expect(top.locator(".graph-more")).toHaveText("+ 9960 more");

  await showGraph(page, JSON.stringify(Array.from({ length: 45 }, (_, i) => i)));
  for (let press = 0; press < 2; press += 1) await page.locator(".graph-more").click();
  await expect(page.locator(".graph-more")).toHaveCount(0);
  await expect(page.locator(".graph-list > li")).toHaveCount(45);
});

test("E9 (AC-4, FR-7): the first picture stops at 100 boxes", async ({ page }) => {
  await page.goto("/");
  const nested = Array.from({ length: 30 }, () => Array.from({ length: 30 }, () => [1]));
  await showGraph(page, JSON.stringify(nested));
  // 1 top box + 20 listed children + 79 of their children, in document order.
  await expect(page.locator(".graph-box")).toHaveCount(100);
  await expect(box(page, "0 [30]").locator(".graph-dot[aria-expanded='true']")).toHaveCount(20);
});

test("E10 (AC-5, FR-8): header colours in both themes", async ({ page }) => {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/");
    await showGraph(page, SMALL);
    for (const [kind, head] of [
      ["object", "0 {3}"],
      ["array", "[2]"],
    ] as const) {
      const header = box(page, head).locator(".graph-head");
      await expect(header).toHaveCSS("background-color", HEADERS[scheme][kind][0]);
      await expect(header).toHaveCSS("color", HEADERS[scheme][kind][1]);
    }
  }
});

test("E11 (AC-6, FR-9): dragging the background moves the picture", async ({ page }) => {
  await page.goto("/");
  await showGraph(page, SMALL);
  const view = await rect(page.locator("#graph-view"));
  const before = await worldPlace(page);
  // Bottom left is empty background: the boxes start top left and the zoom group sits bottom right
  // (spec 013 FR-8).
  const [sx, sy] = [view.x + 60, view.y + view.height - 60];
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  await page.mouse.move(sx - 100, sy - 50, { steps: 5 });
  await page.mouse.up();
  const after = await worldPlace(page);
  expect(after.x - before.x).toBeCloseTo(-100, 0);
  expect(after.y - before.y).toBeCloseTo(-50, 0);
});

test("E12 (AC-6, FR-9): zoom steps, limits, Fit, Ctrl+wheel, no sideways scroll", async ({
  page,
}) => {
  await page.goto("/");
  await showGraph(page, null);
  const zoomIn = page.getByRole("button", { name: "Zoom in" });
  const zoomOut = page.getByRole("button", { name: "Zoom out" });
  await zoomIn.click();
  expect((await worldPlace(page)).s).toBeCloseTo(1.25);
  for (let i = 0; i < 10; i += 1) await zoomOut.click();
  expect((await worldPlace(page)).s).toBeCloseTo(0.25);
  for (let i = 0; i < 10; i += 1) await zoomIn.click();
  expect((await worldPlace(page)).s).toBeCloseTo(2);

  await showGraph(page, SMALL);
  await page.getByRole("button", { name: "Fit" }).click();
  const view = await rect(page.locator("#graph-view"));
  for (const r of await page
    .locator(".graph-box")
    .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))) {
    expect(r.left).toBeGreaterThanOrEqual(view.x);
    expect(r.right).toBeLessThanOrEqual(view.x + view.width);
    expect(r.top).toBeGreaterThanOrEqual(view.y);
    expect(r.bottom).toBeLessThanOrEqual(view.y + view.height);
  }
  const fitted = (await worldPlace(page)).s;
  await page.mouse.move(view.x + view.width / 2, view.y + view.height / 2);
  await page.keyboard.down("Control");
  await page.mouse.wheel(0, -100);
  await page.keyboard.up("Control");
  expect((await worldPlace(page)).s).toBeCloseTo(Math.min(2, fitted * 1.25));

  for (const width of [390, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const sizes = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ]);
    expect(sizes[0], `${width}`).toBe(sizes[1]);
  }
});

test("E13 (AC-7, FR-10): keyboard reaches dots, more lines and buttons; arrows pan", async ({
  page,
}) => {
  await page.goto("/");
  await showGraph(page, null);
  await page.locator("#graph-view").focus();
  const before = await worldPlace(page);
  await page.keyboard.press("ArrowLeft");
  expect((await worldPlace(page)).x - before.x).toBe(40);
  const reached = new Set<string>();
  for (let i = 0; i < 30; i += 1) {
    await page.keyboard.press("Tab");
    const name = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      return el.className || el.getAttribute("aria-label") || el.id;
    });
    reached.add(name);
  }
  for (const kind of ["Zoom in", "Zoom out", "Fit", "graph-dot", "graph-more"]) {
    expect(
      [...reached].some((n) => n.includes(kind)),
      kind,
    ).toBe(true);
  }
  // The last dot tabbed to sits inside the viewport.
  const more = page.locator(".graph-more");
  await more.focus();
  const view = await rect(page.locator("#graph-view"));
  const r = await rect(more);
  expect(r.y + r.height).toBeLessThanOrEqual(view.y + view.height);
  await expect(more).toHaveCSS("outline-style", "solid");
});

test("E14 (AC-5, NFR-2): graph colours meet the contrast rule", async ({ page }) => {
  await page.goto("/");
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    const t = (name: string) =>
      page.evaluate(
        (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(),
        name,
      );
    const field = await t("--md-field");
    const pairs: [string, string, number, string][] = [
      [await t("--on-graph-object"), await t("--graph-object"), 4.5, "object header"],
      [await t("--on-graph-array"), await t("--graph-array"), 4.5, "list header"],
      [await t("--md-on-surface"), field, 4.5, "box text"],
      [await t("--md-on-surface-variant"), field, 4.5, "counts"],
      [await t("--md-primary"), field, 4.5, "dots and more lines"],
      [await t("--md-outline"), field, 3, "lines and box edge"],
      [await t("--md-outline"), await t("--md-surface"), 3, "lines on the background"],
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

test("E15 (AC-8, FR-11): the input stays on this device", async ({ page, baseURL }) => {
  const requests: string[] = [];
  const logs: string[] = [];
  page.on("request", (r) => requests.push(`${r.method()} ${r.url()}`));
  page.on("console", (m) => logs.push(m.text()));
  await page.goto("/");
  const storage = await page.evaluate(() => [localStorage.length, sessionStorage.length]);
  await showGraph(page, null);
  await page.locator(".graph-more").first().click();
  await page.getByRole("button", { name: "Close 0" }).focus();
  await page.keyboard.press("Enter");
  const origin = new URL(baseURL ?? "http://localhost:4173").origin;
  for (const r of requests) {
    expect(r.startsWith("GET "), r).toBe(true);
    expect(new URL(r.slice(4)).origin, r).toBe(origin);
  }
  expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual(storage);
  expect(logs).toEqual([]);
});

test("E16 (AC-9, NFR-1): first picture under 1 s, a + N more under 200 ms", async ({ page }) => {
  await page.goto("/");
  await page.locator("#file-input").setInputFiles(SAMPLE);
  await page.getByRole("button", { name: "Show tree" }).click();
  await expect(page.getByRole("treeitem").first()).toBeVisible();
  const first = await page.evaluate(() => {
    const start = performance.now();
    document.getElementById("view-graph")?.click();
    return performance.now() - start;
  });
  expect(first).toBeLessThan(1000);
  const more = await page.evaluate(() => {
    const start = performance.now();
    (document.querySelector(".graph-more") as HTMLElement).click();
    return performance.now() - start;
  });
  expect(more).toBeLessThan(200);
});

test("E18: screenshots for a person to review", async ({ page }) => {
  const dir = path.resolve("test-results/graph");
  mkdirSync(dir, { recursive: true });
  for (const scheme of ["light", "dark"] as const) {
    for (const [width, height] of [
      [390, 844],
      [1280, 800],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      await showGraph(page, null);
      await page.screenshot({ path: path.join(dir, `${scheme}-${width}.png`) });
    }
  }
});
