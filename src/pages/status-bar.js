// The status bar (spec 013 FR-9): on the left the last action's verdict, then the input's line count and
// size; on the right, that the text stays on this device. Only counts and the file name are shown,
// never the input's text, and nothing is sent or saved (CONSTITUTION guardrails).

import { formatSize } from "./size.js";

const VERDICTS = { valid: "Valid JSON", invalid: "Invalid JSON" };
// Above this many characters the size waits until typing pauses: measuring it takes 0.1-0.2 s on 100 MB
// (spec 013 NFR-3, Changes).
const LARGE_CHARS = 10 * 1024 * 1024;
const PAUSE_MS = 300;

let box = null;
let verdict = null;
let counts = null;
let lines = 1;
let size = ""; // the last measured size, or "…" while a large text's size is pending
let file = null; // { name, bytes } while an opened file too big for the box stands for the input
let timer = 0;
// Whether the box is known to hold only ASCII, whose UTF-8 size is its length. Typing ASCII or deleting
// keeps that true, so a big text's size follows each key at once instead of after a scan (NFR-3).
let ascii = false;
let typedAscii = false; // the edit just made by the input event was one of those

// Any UTF-16 unit from 0x80 up (surrogate pairs included) is outside ASCII.
const NON_ASCII = /[\u0080-\uffff]/;

/** Whether the edit behind an input event leaves ASCII text ASCII: a deletion, a new line, or typed
 * ASCII. Pastes and script-made events carry no typed text, so they are scanned instead. */
function keepsAscii(event) {
  const kind = event.inputType ?? "";
  if (kind.startsWith("delete") || kind === "insertLineBreak") return true;
  return kind === "insertText" && typeof event.data === "string" && !NON_ASCII.test(event.data);
}

/** "1 line · 7 bytes", or for a big file "data.json · 48.2 MB". */
function drawCounts() {
  if (file) {
    counts.textContent = `${file.name} · ${formatSize(file.bytes)}`;
    return;
  }
  const word = lines === 1 ? "line" : "lines";
  counts.textContent = `${lines.toLocaleString("en-US")} ${word} · ${size}`;
}

function measure() {
  timer = 0;
  const text = box.value;
  ascii = !NON_ASCII.test(text);
  size = formatSize(ascii ? text.length : new TextEncoder().encode(text).length);
  drawCounts();
}

/** The count shows at once; so does the size of ASCII kept ASCII by typing. Any other large text's
 * size follows once typing pauses. */
function update() {
  clearTimeout(timer);
  ascii = ascii && typedAscii;
  typedAscii = false;
  if (ascii) {
    size = formatSize(box.value.length);
    drawCounts();
  } else if (box.value.length > LARGE_CHARS) {
    size = "…";
    drawCounts();
    timer = setTimeout(measure, PAUSE_MS);
  } else {
    measure();
  }
}

/** Wires the status bar in `footer` to the input box `textarea`. */
export function setupStatusBar(footer, textarea) {
  box = textarea;
  verdict = footer.querySelector(".status-verdict");
  counts = footer.querySelector(".status-counts");
  // The line numbers already count the lines; their count is reused here (spec 013 NFR-3).
  box.addEventListener("lines", (event) => {
    lines = event.detail.count;
    update();
  });
  // Typing makes the verdict out of date and replaces an opened big file.
  // This listener is added before the line numbers' one, so it runs before their `lines` event.
  box.addEventListener("input", (event) => {
    setVerdict(null);
    file = null;
    typedAscii = keepsAscii(event);
  });
  update();
}

/** Shows "Valid JSON" or "Invalid JSON" for the last action, or nothing (`null`). */
export function setVerdict(kind) {
  verdict.textContent = VERDICTS[kind] ?? "";
  verdict.dataset.kind = kind ?? "";
}

/** Shows an opened file the box does not hold (over 5 MB) by name and size; `null` goes back to the box. */
export function showFile(name, bytes) {
  file = name === null ? null : { name, bytes };
  drawCounts();
}
