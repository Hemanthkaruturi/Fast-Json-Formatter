// Hand-run speed check for formatting in the browser (spec 002, NFR-1 and AC-10; E22).
// Run it on the reference laptop, with the page served first:
//     node tests/browser/serve.mjs        (in one terminal)
//     node tests/perf/browser_format.mjs  (in another)
// It writes a 100 MB file to a temporary folder, opens it in Chromium, presses Format and
// prints how long the page took. The file is deleted afterwards. Nothing is committed.

import { mkdtempSync, openSync, writeSync, closeSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { chromium } from "@playwright/test";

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

const dir = mkdtempSync(path.join(tmpdir(), "jsonformatter-speed-"));
const file = path.join(dir, "hundred-mb.json");
const browser = await chromium.launch();
try {
  writeBigArray(file);
  const page = await browser.newPage();
  await page.goto(BASE_URL);
  await page.locator("#file-input").setInputFiles(file);
  // Time from the press of Format until the download is ready. This includes reading the file.
  const started = Date.now();
  await page.getByRole("button", { name: "Format JSON" }).click();
  await page.waitForFunction(() => document.getElementById("download-link").hidden === false, null, {
    timeout: 120_000,
  });
  const seconds = (Date.now() - started) / 1000;
  console.log(`formatted the 100 MB file in the browser in ${seconds.toFixed(3)} s`);
  if (seconds >= TIME_TARGET_SECONDS) {
    console.log(`over the ${TIME_TARGET_SECONDS} s target (NFR-1): record it in evals.md`);
    process.exitCode = 1;
  } else {
    console.log(`under the ${TIME_TARGET_SECONDS} s target (NFR-1)`);
  }
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
