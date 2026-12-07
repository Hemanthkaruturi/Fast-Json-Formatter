// Hand-run speed check in the browser for formatting (spec 002, NFR-1 and AC-10; E22) and
// minifying (spec 003, NFR-1 and AC-10; E25). Run it on the reference laptop, with the page
// served first:
//     node tests/browser/serve.mjs                    (in one terminal)
//     node tests/perf/browser_format.mjs minify       (in another; or "format", the default)
// It writes a 100 MB file to a temporary folder, opens it in Chromium, presses the chosen button
// and prints how long the page took. The file is deleted afterwards. Nothing is committed.
// "tree-tools" (spec 014 NFR-1, E20) instead writes a file just under 5 MB, shows its tree, and times
// a search after its 300 ms pause, and Expand all.

import { mkdtempSync, openSync, writeSync, closeSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "@playwright/test";

const MODES = {
  format: { button: "Format JSON", link: "download-link", verb: "formatted" },
  minify: { button: "Minify JSON", link: "minify-download-link", verb: "minified" },
};
const modeName = process.argv[2] ?? "format";
const mode = MODES[modeName];
if (!mode && modeName !== "tree-tools") {
  console.error("usage: node tests/perf/browser_format.mjs [format|minify|tree-tools]");
  process.exit(2);
}

const BASE_URL = process.env.BASE_URL ?? "http://localhost:4173";
const SIZE_TARGET_BYTES = 100 * 1024 * 1024;
const TIME_TARGET_SECONDS = 2.0; // NFR-1 of spec 002, changed from 1 second on the user's decision

function writeBigArray(file) {
  // The same shape as the Rust timing test: a flat array of small numbers.
  const fd = openSync(file, "w");
  const chunk = Buffer.from("12345,".repeat(100_000));
  let written = writeSync(fd, "[");
  while (written + chunk.length + 8 < SIZE_TARGET_BYTES) {
    writeSync(fd, chunk);
    written += chunk.length;
  }
  writeSync(fd, "0]");
  closeSync(fd);
}

const TREE_LIMIT_BYTES = 5 * 1024 * 1024; // the tree's limit (spec 004 FR-9)
const SEARCH_PAUSE_MS = 300; // spec 014 FR-5
const SEARCH_TARGET_SECONDS = 0.5; // spec 014 NFR-1
const EXPAND_TARGET_SECONDS = 1.0; // spec 014 NFR-1

function writeRecords(file) {
  // Records shaped like tests/data/sample-10000-records.json, up to just under 5 MB.
  const fd = openSync(file, "w");
  let written = writeSync(fd, "[");
  for (let id = 1; ; id += 1) {
    const record = `{"id":${id},"name":"Ada Lovelace","city":"Lake ${id}","active":true},`;
    if (written + record.length + 2 >= TREE_LIMIT_BYTES) break;
    written += writeSync(fd, record);
  }
  writeSync(fd, "{}]");
  closeSync(fd);
}

/** Seconds from `start()` until `done` holds in the page. */
async function timed(page, start, done, arg) {
  const started = Date.now();
  await start();
  await page.waitForFunction(done, arg, { timeout: 60_000 });
  return (Date.now() - started) / 1000;
}

function report(what, seconds, target) {
  const verdict = seconds <= target ? "within" : "over";
  console.log(`${what}: ${seconds.toFixed(3)} s, ${verdict} the ${target} s target (NFR-1)`);
  if (seconds > target) process.exitCode = 1;
}

async function timeTreeTools(browser, file) {
  writeRecords(file);
  const page = await browser.newPage();
  await page.goto(BASE_URL);
  await page.locator("#file-input").setInputFiles(file);
  await page.getByRole("button", { name: "Show tree" }).click();
  await page.waitForSelector('[role="treeitem"]');
  // Expand all on the tree as first drawn, then close it again before the search.
  const expand = await timed(
    page,
    () => page.getByRole("button", { name: "Expand all", exact: true }).click(),
    () => document.querySelectorAll('[role="treeitem"]').length === 5000,
  );
  report("Expand all", expand, EXPAND_TARGET_SECONDS);
  await page.getByRole("button", { name: "Collapse all", exact: true }).click();
  const search = await timed(
    page,
    () => page.getByRole("searchbox", { name: "Search tree" }).fill("lake"),
    () => /^1 of /.test(document.getElementById("tree-search-status").textContent),
  );
  report("search count (after the pause)", search - SEARCH_PAUSE_MS / 1000, SEARCH_TARGET_SECONDS);
  // Reaching the match opens its list as a click would; printed for the record, not a target.
  const reached = await timed(
    page,
    async () => {},
    () => document.querySelector('[role="treeitem"][tabindex="0"] mark.current') !== null,
  );
  console.log(`match reached ${(search + reached).toFixed(3)} s after typing`);
}

const dir = mkdtempSync(path.join(tmpdir(), "jsonformatter-speed-"));
const file = path.join(dir, "hundred-mb.json");
const browser = await chromium.launch();
try {
  if (mode) await timeRewrite(browser);
  else await timeTreeTools(browser, path.join(dir, "five-mb.json"));
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}

async function timeRewrite(browser) {
  writeBigArray(file);
  const page = await browser.newPage();
  await page.goto(BASE_URL);
  await page.locator("#file-input").setInputFiles(file);
  // Time from the press of Format until the download is ready. This includes reading the file.
  const started = Date.now();
  await page.getByRole("button", { name: mode.button }).click();
  await page.waitForFunction((id) => document.getElementById(id).hidden === false, mode.link, {
    timeout: 120_000,
  });
  const seconds = (Date.now() - started) / 1000;
  console.log(`${mode.verb} the 100 MB file in the browser in ${seconds.toFixed(3)} s`);
  if (seconds >= TIME_TARGET_SECONDS) {
    console.log(`over the ${TIME_TARGET_SECONDS} s target (NFR-1): record it in evals.md`);
    process.exitCode = 1;
  } else {
    console.log(`under the ${TIME_TARGET_SECONDS} s target (NFR-1)`);
  }
}
