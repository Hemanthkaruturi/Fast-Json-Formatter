// Line numbers in the input box (spec 011 FR-8 to FR-10, NFR-1; E10 to E15 in
// specs/011-panel-full-screen/evals.md).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const TMP = path.resolve(__dirname, "../../test-results/line-numbers");

/** Writes `text` to a file of this worker's own, so tests running in parallel never share one. */
function tempFile(name: string, text: string): string {
  mkdirSync(TMP, { recursive: true });
  const file = path.join(TMP, `${test.info().workerIndex}-${name}`);
  writeFileSync(file, text);
  return file;
}

/** The numbers drawn in the gutter, top to bottom, with each one's top relative to its line's top. */
function shownNumbers(page: Page) {
  return page.evaluate(() => {
    const box = document.getElementById("input-text") as HTMLTextAreaElement;
    const style = getComputedStyle(box);
    const lineHeight = parseFloat(style.lineHeight);
    const textTop =
      box.getBoundingClientRect().top +
      parseFloat(style.paddingTop) +
      parseFloat(style.borderTopWidth);
    return Array.from(document.querySelectorAll(".line-numbers .line-number"))
      .map((el) => {
        const n = Number(el.textContent);
        const lineTop = textTop + (n - 1) * lineHeight - box.scrollTop;
        return { n, offset: el.getBoundingClientRect().top - lineTop };
      })
      .filter(({ offset }) => Number.isFinite(offset));
  });
}

/** The numbers whose rows are inside the input box's visible text area. */
async function visibleNumbers(page: Page): Promise<number[]> {
  return page.evaluate(() => {
    const box = document.getElementById("input-text") as HTMLTextAreaElement;
    const b = box.getBoundingClientRect();
    return Array.from(document.querySelectorAll(".line-numbers .line-number"))
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return r.top >= b.top - 1 && r.bottom <= b.bottom + 1;
      })
      .map((el) => Number(el.textContent));
  });
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
});

test("E10 (AC-8): one number per line, each beside its line, hidden from screen readers", async ({
  page,
}) => {
  await page.getByLabel("Paste JSON").fill('{\n"a": 1,\n"b": 2\n}');
  await expect.poll(() => visibleNumbers(page)).toEqual([1, 2, 3, 4]);
  for (const { offset } of await shownNumbers(page))
    expect(Math.abs(offset)).toBeLessThanOrEqual(2);
  await expect(page.locator(".line-numbers")).toHaveAttribute("aria-hidden", "true");
  const select = await page
    .locator(".line-numbers")
    .evaluate((el) => getComputedStyle(el).userSelect);
  expect(select).toBe("none");
});

test("E11 (AC-8): scrolling keeps the numbers beside their lines", async ({ page }) => {
  const text = Array.from({ length: 10000 }, (_, i) => `"line ${i + 1}",`).join("\n");
  await page.locator("#input-text").evaluate((box: HTMLTextAreaElement, t) => {
    box.value = t;
    box.dispatchEvent(new Event("input"));
  }, text);
  await page.locator("#input-text").evaluate((box: HTMLTextAreaElement) => {
    const lineHeight = parseFloat(getComputedStyle(box).lineHeight);
    box.scrollTop = 4999 * lineHeight;
  });
  await expect.poll(async () => (await visibleNumbers(page))[0]).toBe(5000);
  for (const { offset } of await shownNumbers(page))
    expect(Math.abs(offset)).toBeLessThanOrEqual(2);
});

test("E12 (AC-8): copying the input gives only the JSON text", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const text = '{\n  "a": [1, 2]\n}';
  await page.getByLabel("Paste JSON").fill(text);
  await page.getByLabel("Paste JSON").focus();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("ControlOrMeta+C");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text);
});

for (const width of [390, 1280, 1920]) {
  test(`E13 (AC-9): a minified 0.9 MB file is one sideways-scrolling line at ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    const items = Array.from({ length: 45000 }, (_, i) => `{"id":${i},"v":"x"}`).join(",");
    expect(items.length).toBeLessThan(1_048_576);
    expect(items.length).toBeGreaterThan(850_000);
    const file = tempFile("minified.json", `[${items}]`);
    await page.locator("#file-input").setInputFiles(file);
    await expect.poll(() => visibleNumbers(page)).toEqual([1]);
    const input = page.locator("#input-text");
    expect(await input.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(pageWidth).toBeLessThanOrEqual(width);
  });
}

test("E19 (AC-9): a line over 1 MB makes the box wrap, with numbers at each line's first row", async ({
  page,
}) => {
  const input = page.locator("#input-text");
  await input.evaluate((box: HTMLTextAreaElement) => {
    box.value = `[${"1,".repeat(2_300_000)}1]\n2`;
    box.dispatchEvent(new Event("input"));
  });
  await expect(input).toHaveAttribute("wrap", "soft");
  expect(await input.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  // Where line 2 really starts, from the box's own layout: its scroll height is the top padding, the
  // rows, and a padding remainder Chrome trims. 200 one-character lines (200 rows) give that remainder;
  // the real text then gives its row count. The text is put back without an input event, so the box
  // stays wrapped throughout.
  const secondLineRow = await input.evaluate((box: HTMLTextAreaElement) => {
    const style = getComputedStyle(box);
    const lineHeight = parseFloat(style.lineHeight);
    const top = parseFloat(style.paddingTop);
    const text = box.value;
    box.value = "a\n".repeat(199) + "a";
    const rest = box.scrollHeight - top - 200 * lineHeight;
    box.value = text;
    const rows = Math.round((box.scrollHeight - top - rest) / lineHeight);
    return (rows - 1) * lineHeight;
  });
  /** Distance of number `n` from the top of the row where its line starts. */
  const offset = (n: number, lineTop: number) =>
    page.evaluate(
      ([num, top]) => {
        const box = document.getElementById("input-text") as HTMLTextAreaElement;
        const style = getComputedStyle(box);
        const textTop =
          box.getBoundingClientRect().top +
          parseFloat(style.borderTopWidth) +
          parseFloat(style.paddingTop) -
          box.scrollTop;
        const el = Array.from(document.querySelectorAll(".line-numbers .line-number")).find(
          (e) => e.textContent === String(num),
        );
        return el ? el.getBoundingClientRect().top - (textTop + top) : 99;
      },
      [n, lineTop],
    );
  await expect.poll(async () => Math.abs(await offset(1, 0))).toBeLessThanOrEqual(2);
  await input.evaluate((box) => (box.scrollTop = box.scrollHeight));
  await expect.poll(async () => Math.abs(await offset(2, secondLineRow))).toBeLessThanOrEqual(2);
  await input.evaluate((box: HTMLTextAreaElement) => {
    box.value = "2";
    box.dispatchEvent(new Event("input"));
  });
  await expect(input).toHaveAttribute("wrap", "off");
});

test("E14 (AC-10): numbers follow an empty box, a paste and an opened file", async ({ page }) => {
  await expect.poll(() => visibleNumbers(page)).toEqual([1]);
  await page.getByLabel("Paste JSON").fill("[\n1,\n2]");
  await expect.poll(() => visibleNumbers(page)).toEqual([1, 2, 3]);
  const lines = Array.from({ length: 50 }, (_, i) => (i === 0 ? "[" : i === 49 ? "0]" : `${i},`));
  await page.locator("#file-input").setInputFiles(tempFile("fifty.json", lines.join("\n")));
  await expect.poll(async () => (await visibleNumbers(page))[0]).toBe(1);
  await page.locator("#input-text").evaluate((box) => (box.scrollTop = box.scrollHeight));
  await expect.poll(async () => (await visibleNumbers(page)).at(-1)).toBe(50);
});

test("E15 (AC-12, NFR-1): a 100 MB input is numbered within 100 ms, also after typing", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const times = await page.evaluate(() => {
    const box = document.getElementById("input-text") as HTMLTextAreaElement;
    // 100 MB as 100,000 lines of about 1 KB each, like long records.
    const line = `{"k":"${"x".repeat(1000)}"},`;
    const text = Array.from(
      { length: Math.ceil((100 * 1024 * 1024) / (line.length + 1)) },
      () => line,
    ).join("\n");
    box.value = text;
    let t = performance.now();
    box.dispatchEvent(new Event("input"));
    const placed = performance.now() - t;
    box.setSelectionRange(box.value.length, box.value.length);
    box.value += "\n";
    t = performance.now();
    box.dispatchEvent(new Event("input"));
    const typed = performance.now() - t;
    return { placed, typed, lines: text.split("\n").length + 1 };
  });
  expect(times.placed).toBeLessThan(100);
  expect(times.typed).toBeLessThan(100);
  await expect(page.locator(".line-numbers")).toHaveAttribute("data-lines", String(times.lines));
});
