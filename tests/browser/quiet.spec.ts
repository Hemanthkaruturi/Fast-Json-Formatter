// The quiet pro look (spec 013 FR-1 to FR-14, NFR-1 to NFR-3; E1 to E19 in
// specs/013-quiet-pro-look/evals.md). The default context has a mouse; touch runs with hasTouch.
import { mkdirSync, openSync, closeSync, writeSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { contrast } from "./contrast";

const TMP = path.resolve(__dirname, "../../test-results/quiet");

const box = async (page: Page, selector: string) => {
  const b = await page.locator(selector).first().boundingBox();
  if (!b) throw new Error(`no box for ${selector}`);
  return b;
};

const css = (page: Page, selector: string, property: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), property);

const drawGraph = async (page: Page) => {
  await page.getByLabel("Paste JSON").fill('{"a": {"b": 1}, "c": [1, 2]}');
  await page.getByRole("button", { name: "Show tree" }).click();
  await page.getByRole("button", { name: "Graph" }).click();
  await expect(page.locator(".graph-controls")).toBeVisible();
};

/** Text colour of `selector` and the opaque background it sits on. */
const colours = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => {
      let node: Element | null = el;
      let background = "rgb(0, 0, 0)";
      while (node) {
        const b = getComputedStyle(node).backgroundColor;
        const alpha = (b.match(/[\d.]+/g) ?? []).map(Number)[3];
        if (b !== "rgba(0, 0, 0, 0)" && (alpha === undefined || alpha === 1)) {
          background = b;
          break;
        }
        node = node.parentElement;
      }
      return { text: getComputedStyle(el).color, background };
    });

/** The theme's primary colour as the browser computes it, e.g. "rgb(11, 87, 208)". */
const primaryColour = (page: Page) =>
  page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--md-primary)";
    document.body.append(probe);
    const colour = getComputedStyle(probe).color;
    probe.remove();
    return colour;
  });

test("E1 (AC-1): all four actions are plain; corners are 6 px", async ({ page }) => {
  await page.goto("/");
  for (const id of ["#check-button", "#format-button", "#minify-button", "#tree-button"]) {
    await page.locator(id).hover();
    expect(await css(page, id, "background-color"), id).toBe("rgba(0, 0, 0, 0)");
    expect(await css(page, id, "border-top-width"), id).toBe("0px");
    expect(await css(page, id, "box-shadow"), id).toBe("none");
  }
  for (const sel of [
    "#check-button",
    "#format-button",
    ".file-label",
    "#indent",
    "#theme-toggle",
  ]) {
    expect(await css(page, sel, "border-top-left-radius"), sel).toBe("6px");
  }
});

test("E2 (AC-2): dividers stand after the name and before the right end", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const dividers = page.locator(".toolbar .bar-divider");
  await expect(dividers).toHaveCount(2);
  const [first, second] = [
    await dividers.nth(0).boundingBox(),
    await dividers.nth(1).boundingBox(),
  ];
  expect(first?.width).toBe(1);
  const name = await box(page, ".toolbar h1");
  const check = await box(page, "#check-button");
  const tree = await box(page, "#tree-button");
  const theme = await box(page, "#theme-toggle");
  expect(first?.x ?? 0).toBeGreaterThan(name.x + name.width - 1);
  expect(first?.x ?? 0).toBeLessThan(check.x);
  expect(second?.x ?? 0).toBeGreaterThan(tree.x + tree.width - 1);
  expect(second?.x ?? 0).toBeLessThan(theme.x);
});

test("E3 (AC-3): the last action is tinted with primary text, no ring", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a":1}');
  await page.getByRole("button", { name: "Format JSON" }).click();
  const format = page.locator("#format-button");
  await expect(format).toHaveAttribute("aria-current", "true");
  expect(await css(page, "#format-button", "background-color")).not.toBe("rgba(0, 0, 0, 0)");
  const primary = await primaryColour(page);
  // Colours fade in over a short transition (spec 008 motion), so wait for the final value.
  await expect(format).toHaveCSS("color", primary);
  expect(await css(page, "#format-button", "box-shadow")).toBe("none");
  await page.getByRole("button", { name: "Minify JSON" }).click();
  await expect(format).not.toHaveAttribute("aria-current", "true");
  await expect(page.locator("#minify-button")).toHaveAttribute("aria-current", "true");
});

test("E4 (AC-4): the indent menu sets Format JSON's indent", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("combobox", { name: "Indent" });
  await expect(menu).toHaveValue("2");
  expect(await menu.evaluate((s: HTMLSelectElement) => s.selectedOptions[0].text)).toBe("2 spaces");
  await expect(page.locator(".toolbar").getByText("Indent", { exact: true })).toHaveCount(0);
  await menu.selectOption({ label: "Tab" });
  await page.getByLabel("Paste JSON").fill('{"a":1}');
  await page.getByRole("button", { name: "Format JSON" }).click();
  await expect(page.locator("#output-text")).toHaveValue('{\n\t"a": 1\n}');
});

test("E5 (AC-5): one theme button switches and remembers the theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const toggle = page.locator("#theme-toggle");
  await expect(toggle).toHaveAccessibleName("Switch to light theme");
  await expect(toggle).toHaveAttribute("title", "Switch to light theme");
  // The page's colours fade between themes, so wait for each theme's final background.
  const body = page.locator("body");
  await expect(body).toHaveCSS("background-color", "rgb(19, 19, 20)");
  await toggle.click();
  await expect(toggle).toHaveAccessibleName("Switch to dark theme");
  await expect(body).toHaveCSS("background-color", "rgb(248, 250, 253)");
  await page.reload();
  await expect(body).toHaveCSS("background-color", "rgb(248, 250, 253)");
  await expect(page.locator("#theme-toggle")).toHaveAccessibleName("Switch to dark theme");
});

test("E6 (AC-6): code areas are flush, with a line under each heading", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Paste JSON").fill('{"a":1}');
  await page.getByRole("button", { name: "Format JSON" }).click();
  for (const sel of ["#input-text", "#output-text"]) {
    expect(await css(page, sel, "border-top-width"), sel).toBe("0px");
    expect(await css(page, sel, "border-top-left-radius"), sel).toBe("0px");
  }
  await drawGraph(page);
  for (const sel of ["#graph-view"]) {
    expect(await css(page, sel, "border-top-width"), sel).toBe("0px");
    expect(await css(page, sel, "border-top-left-radius"), sel).toBe("0px");
  }
  await page.getByRole("button", { name: "Tree", exact: true }).click();
  expect(await css(page, "#tree-view", "border-top-width")).toBe("0px");
  expect(await css(page, "#tree-view", "border-top-left-radius")).toBe("0px");
  for (const panel of ["#input-panel", "#output-panel"]) {
    expect(await css(page, `${panel} .panel-head`, "border-bottom-width"), panel).toBe("1px");
  }
});

test("E7 (AC-7): full screen is one bar over edge-to-edge content", async ({ page }) => {
  for (const size of [
    { width: 1280, height: 800 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(size);
    await page.goto("/");
    await drawGraph(page);
    await page.locator("#output-panel .full-screen-button").click();
    await expect(page.locator("#output-panel .panel-head")).toBeHidden();
    expect(await page.locator("#view-switch").evaluate((s) => s.closest(".toolbar") !== null)).toBe(
      true,
    );
    const exit = page.getByRole("button", { name: "Exit full screen" });
    expect(await exit.evaluate((b) => b.closest(".toolbar") !== null)).toBe(true);
    const bar = await box(page, ".toolbar");
    const panel = await box(page, "#output-panel");
    expect(Math.abs(panel.y - (bar.y + bar.height))).toBeLessThanOrEqual(1);
    expect(Math.abs(panel.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(panel.x + panel.width - size.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(panel.y + panel.height - size.height)).toBeLessThanOrEqual(1);
    await page.keyboard.press("Escape");
    expect(
      await page
        .locator("#view-switch")
        .evaluate((s) => s.parentElement?.matches("#output-panel .panel-head")),
    ).toBe(true);
    expect(
      await page
        .locator("#output-panel .full-screen-button")
        .evaluate((b) => b.parentElement?.matches("#output-panel .panel-head")),
    ).toBe(true);
  }
});

test("E8 (AC-8): the zoom group sits bottom right and shows the zoom level", async ({ page }) => {
  await page.goto("/");
  await drawGraph(page);
  const names = await page
    .locator(".graph-controls > *")
    .evaluateAll((els) => els.map((e) => e.getAttribute("aria-label")));
  expect(names).toEqual(["Zoom out", "Zoom level", "Zoom in", "Fit"]);
  const group = await box(page, ".graph-controls");
  const graph = await box(page, "#graph-view");
  expect(graph.x + graph.width - (group.x + group.width)).toBeLessThanOrEqual(16);
  expect(graph.y + graph.height - (group.y + group.height)).toBeLessThanOrEqual(16);
  const level = page.getByLabel("Zoom level");
  await expect(level).toHaveText("100%");
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect(level).toHaveText("125%");
});

test("E9 (AC-9): the status bar shows the verdict, lines and size", async ({ page }) => {
  await page.goto("/");
  const status = page.locator("footer");
  await expect(status).toContainText("Stays on this device");
  await expect(status.locator("svg").first()).toBeVisible();
  const input = page.getByLabel("Paste JSON");
  await input.fill('{"a":1}');
  await page.getByRole("button", { name: "Check JSON" }).click();
  await expect(status).toContainText("Valid JSON");
  await expect(status).toContainText("1 line · 7 bytes");
  await input.fill('{"a":}');
  await page.getByRole("button", { name: "Check JSON" }).click();
  await expect(status).toContainText("Invalid JSON");
  await input.press("End");
  await input.pressSequentially(" ");
  await expect(status).not.toContainText("Invalid JSON");
  await expect(status).not.toContainText("Valid JSON");
  await expect(status).toContainText("1 line · 7 bytes");
  // Typed text that is not ASCII counts in UTF-8 bytes; deleting it brings the size back.
  await input.pressSequentially("é");
  await expect(status).toContainText("1 line · 9 bytes");
  await input.press("Backspace");
  await expect(status).toContainText("1 line · 7 bytes");
});

test("E10 (AC-9): a file over 5 MB shows its name and size, no line count", async ({ page }) => {
  mkdirSync(TMP, { recursive: true });
  const file = path.join(TMP, `${test.info().workerIndex}-six-mb.json`);
  const fd = openSync(file, "w");
  writeSync(fd, `[${"1,".repeat(3 * 1024 * 1024 - 1)}1]`);
  closeSync(fd);
  await page.goto("/");
  await page.locator("#file-input").setInputFiles(file);
  const status = page.locator("footer");
  await expect(status).toContainText(path.basename(file));
  await expect(status).toContainText("6.0 MB");
  await expect(status).not.toContainText("line");
});

test("E11 (AC-11): contrast holds in both themes", async ({ page }) => {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/");
    await drawGraph(page);
    for (const sel of ["#tree-button", ".status-text", ".graph-zoom-level"]) {
      const c = await colours(page, sel);
      expect(contrast(c.text, c.background), `${scheme} ${sel}`).toBeGreaterThanOrEqual(4.5);
    }
    for (const sel of ["#theme-toggle", ".graph-controls button"]) {
      const c = await colours(page, sel);
      expect(contrast(c.text, c.background), `${scheme} ${sel}`).toBeGreaterThanOrEqual(3);
    }
    const menu = await page.locator("#indent").evaluate((m) => ({
      edge: getComputedStyle(m).borderTopColor,
      bar: getComputedStyle(m.closest(".toolbar") as Element).backgroundColor,
    }));
    expect(contrast(menu.edge, menu.bar), `${scheme} menu edge`).toBeGreaterThanOrEqual(3);
  }
});

const sizes = (page: Page) =>
  page.evaluate(() =>
    ["#indent", "#theme-toggle", ".graph-controls button"].flatMap((sel) =>
      Array.from(document.querySelectorAll(sel)).map((el) => ({
        sel,
        height: el.getBoundingClientRect().height,
      })),
    ),
  );

test("E12 (AC-12): mouse sizes for the new controls; no sideways scroll", async ({ page }) => {
  await page.goto("/");
  await drawGraph(page);
  for (const s of await sizes(page)) {
    expect(s.height, s.sel).toBeGreaterThanOrEqual(30);
    expect(s.height, s.sel).toBeLessThanOrEqual(32);
  }
  for (const width of [390, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const m = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(m.scroll, `${width}`).toBe(m.client);
  }
});

test.describe("touch screen", () => {
  test.use({ hasTouch: true });

  test("E12 (AC-12): touch keeps 44 px for the new controls", async ({ page }) => {
    await page.goto("/");
    await drawGraph(page);
    for (const s of await sizes(page)) expect(s.height, s.sel).toBeGreaterThanOrEqual(44);
  });
});

// Timed from the browser's input event for a real key press: setting `value` from a script makes the
// browser lay out the whole 100 MB again, which is not what typing does.
test("E13 (AC-13): on 100 MB the line count follows within 100 ms, the size within 1 s, and no input shows", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.goto("/");
  const expected = await page.evaluate(() => {
    const box = document.getElementById("input-text") as HTMLTextAreaElement;
    const line = `{"k":"marker-${"x".repeat(1000)}"},`;
    const count = Math.ceil((100 * 1024 * 1024) / (line.length + 1));
    box.value = Array.from({ length: count }, () => line).join("\n");
    box.dispatchEvent(new Event("input"));
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
    const marks: Record<string, number | string> = {};
    (window as unknown as { marks: typeof marks }).marks = marks;
    // Capture runs before the page's own listeners, bubbling on document after them.
    document.addEventListener("input", () => (marks.input = performance.now()), {
      capture: true,
      once: true,
    });
    document.addEventListener(
      "input",
      () => {
        marks.handled = performance.now();
        marks.countText = document.querySelector("footer")?.textContent ?? "";
      },
      { once: true },
    );
    const counts = document.querySelector(".status-counts") as HTMLElement;
    new MutationObserver(() => {
      if (marks.input && /\d MB/.test(counts.textContent ?? "")) marks.sized ??= performance.now();
    }).observe(counts, { childList: true, characterData: true, subtree: true });
    return `${(count + 1).toLocaleString("en-US")} lines`;
  });
  // Let the browser finish laying out the pasted text before the key press: wait until a frame
  // comes quickly again (a busy machine running other tests can take well over 10 s).
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const start = performance.now();
          await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
          return performance.now() - start;
        }),
      { timeout: 90_000, intervals: [500] },
    )
    .toBeLessThan(100);
  await page.keyboard.press("Enter");
  await expect
    .poll(
      () => page.evaluate(() => (window as unknown as { marks: { sized?: number } }).marks.sized),
      { timeout: 60_000 },
    )
    .toBeTruthy();
  const m = await page.evaluate(() => ({
    ...(window as unknown as { marks: Record<string, number | string> }).marks,
    text: document.querySelector("footer")?.textContent ?? "",
  }));
  const at = (k: string) => Number(m[k]) - Number(m.input);
  expect(String(m.countText)).toContain(expected);
  expect(at("handled")).toBeLessThan(100);
  expect(at("sized")).toBeLessThan(1000);
  expect(String(m.countText)).not.toContain("marker");
  expect(m.text).not.toContain("marker");
});

test("E16 (AC-14): results are quiet: no success box or label; Check shows the item count", async ({
  page,
}) => {
  await page.goto("/");
  const input = page.getByLabel("Paste JSON");
  const result = page.locator("#result");
  await input.fill('{"a":1}');
  await page.getByRole("button", { name: "Format JSON" }).click();
  await expect(page.getByRole("textbox", { name: "Formatted JSON" })).toBeVisible();
  // Hidden to the eye, still the box's name: the shared visually-hidden pattern.
  await expect(page.locator("label[for='output-text']")).toHaveClass(/visually-hidden/);
  await expect(page.locator("label[for='output-text']")).toHaveCSS("position", "absolute");
  await expect(result).toBeEmpty();
  await expect(result).toBeHidden();
  await expect(page.getByRole("link", { name: /Download/ })).toBeVisible();
  await page.getByRole("button", { name: "Check JSON" }).click();
  await expect(result).toHaveText("Top-level items: 1");
  expect(await css(page, "#result", "border-top-width")).toBe("0px");
  await input.fill('{"a":}');
  await page.getByRole("button", { name: "Check JSON" }).click();
  await expect(result).toContainText("Invalid JSON. Line 1, column 6:");
});

test("E17 (AC-15): no snackbar after any action", async ({ page }) => {
  await page.goto("/");
  const input = page.getByLabel("Paste JSON");
  await input.fill('{"a":1}');
  for (const name of ["Format JSON", "Minify JSON", "Check JSON"]) {
    await page.getByRole("button", { name }).click();
    await expect(page.locator("#snackbar, .snackbar")).toHaveCount(0);
  }
  await input.fill('{"a":}');
  await page.getByRole("button", { name: "Check JSON" }).click();
  await expect(page.locator("#snackbar, .snackbar")).toHaveCount(0);
});

test("E18 (AC-16): a focused text box marks its heading line, not a ring", async ({ page }) => {
  await page.goto("/");
  const head = page.locator("#input-panel .panel-head");
  await page.getByLabel("Paste JSON").click();
  expect(await css(page, "#input-text", "outline-style")).toBe("none");
  await expect(head).toHaveCSS("border-bottom-width", "2px");
  await expect(head).toHaveCSS("border-bottom-color", await primaryColour(page));
  await page.keyboard.press("Tab");
  await expect(head).toHaveCSS("border-bottom-width", "1px");
});

test("E19 (AC-17): everything is 10% smaller with a mouse", async ({ page }) => {
  await page.goto("/");
  expect(await css(page, "body", "font-size")).toBe("14.4px");
  const check = await box(page, "#check-button");
  expect(check.height).toBeGreaterThanOrEqual(30);
  expect(check.height).toBeLessThanOrEqual(32);
  expect(await css(page, "#check-button", "font-size")).toBe("13px");
  expect(parseFloat(await css(page, "#input-text", "font-size"))).toBeCloseTo(13.68, 1);
  await drawGraph(page);
  expect(parseFloat(await css(page, ".graph-box", "font-size"))).toBeCloseTo(12.24, 1);
});

test.describe("touch screen, scale", () => {
  test.use({ hasTouch: true });

  test("E19 (AC-17): touch keeps Check JSON at least 44 px", async ({ page }) => {
    await page.goto("/");
    expect((await box(page, "#check-button")).height).toBeGreaterThanOrEqual(44);
  });
});

test("E20 (AC-18): the app icons load from the page's host and the heading shows the logo", async ({
  page,
}) => {
  await page.goto("/");
  const links = await page
    .locator("link[rel='icon'], link[rel='apple-touch-icon'], link[rel='manifest']")
    .evaluateAll((els) => els.map((e) => (e as HTMLLinkElement).href));
  expect(links.length).toBe(7);
  for (const href of links) {
    expect(new URL(href).origin, href).toBe(new URL(page.url()).origin);
    expect((await page.request.get(href)).status(), href).toBe(200);
  }
  const manifestHref = links.find((h) => h.endsWith(".webmanifest")) ?? "";
  const manifest = await (await page.request.get(manifestHref)).json();
  expect(manifest.name).toBe("JSON Studio");
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(["192x192", "512x512"]);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("JSON Studio");
  await expect(page.locator("h1 svg.brand-logo")).toBeVisible();
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.reload();
    const bar = await css(page, ".toolbar", "background-color");
    const primary = await primaryColour(page);
    await expect(page.locator(".logo-studio")).toHaveCSS("fill", primary);
    for (const sel of [".logo-json", ".logo-studio"]) {
      const fill = await css(page, sel, "fill");
      expect(contrast(fill, bar), `${scheme} ${sel}`).toBeGreaterThanOrEqual(4.5);
    }
  }
});
