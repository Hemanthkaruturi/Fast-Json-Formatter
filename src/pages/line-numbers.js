// Line numbers beside the input box (spec 011 FR-8 to FR-10). The box does not wrap, so every line is
// one row of the same height and the number of a row follows from the scroll position. Only the rows
// in view are drawn, so a 100 MB input costs one count per change and a few dozen numbers per scroll
// (NFR-1). Nothing here keeps or logs the text; only line counts and lengths are kept.
//
// A line over 1 MB is too slow for the browser to lay out unwrapped (spec 011 Changes), so while one
// exists the box wraps after a fixed number of characters and each number goes to its line's first row.

const WRAP_LIMIT = 1_048_576; // characters in one line (FR-9)

let box = null;
let gutter = null;
let column = null;
let lines = 1;
let lengths = null; // line lengths, kept only while the box wraps
let starts = null; // first row of each line while wrapping, for the box's current width
let frame = 0;

/** Counts lines and finds the longest; `indexOf` scans far faster than a split on big text. */
function scan(text) {
  let count = 1;
  let longest = 0;
  let from = 0;
  let at = text.indexOf("\n");
  while (at !== -1) {
    longest = Math.max(longest, at - from);
    count += 1;
    from = at + 1;
    at = text.indexOf("\n", from);
  }
  return { count, longest: Math.max(longest, text.length - from) };
}

function lineLengths(text, count) {
  const result = new Float64Array(count);
  let from = 0;
  for (let i = 0; i < count - 1; i += 1) {
    const at = text.indexOf("\n", from);
    result[i] = at - from;
    from = at + 1;
  }
  result[count - 1] = text.length - from;
  return result;
}

/** The first row of every line: a running sum of each line's rows (an empty line takes one row). */
function rowStarts(perRow) {
  const result = new Float64Array(lines + 1);
  for (let i = 0; i < lines; i += 1) {
    result[i + 1] = result[i] + Math.max(1, Math.ceil(lengths[i] / perRow));
  }
  return result;
}

/**
 * The first rows for the box's current width. The browser's rows hold a little more or less than the
 * font's width suggests (rounding, room for the cursor), so the characters per row are searched, as a
 * fraction, until the rows add up to the box's real row count. Only lines longer than a row take part
 * in that search; shorter ones are one row each. Worked out once per text or size change.
 */
function wrappedRows(style, lineHeight) {
  if (starts) return starts;
  const probe = document.createElement("canvas").getContext("2d");
  probe.font = style.font;
  const width = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const estimate = Math.max(1, width / probe.measureText("0").width);
  const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
  // Chrome trims part of the bottom padding from the scroll height (a small fraction of a row), and on
  // tens of thousands of rows its scroll height drifts by several pixels either way; the nearest whole
  // row is right in both cases, where rounding up was a row too many on some widths.
  const realRows = Math.round((box.scrollHeight - padding) / lineHeight);
  let low = estimate * 0.9;
  let high = estimate * 1.1;
  const long = lengths.filter((length) => length > low);
  const rowsAt = (perRow) =>
    lines - long.length + long.reduce((sum, length) => sum + Math.ceil(length / perRow), 0);
  for (let step = 0; step < 40; step += 1) {
    const mid = (low + high) / 2;
    if (rowsAt(mid) > realRows) low = mid;
    else high = mid;
  }
  starts = rowStarts(high);
  return starts;
}

/** The line holding `row`: a binary search over the first rows. */
function lineAtRow(rows, row) {
  let low = 0;
  let high = lines - 1;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (rows[mid] <= row) low = mid;
    else high = mid - 1;
  }
  return low;
}

function draw() {
  frame = 0;
  const style = getComputedStyle(box);
  const lineHeight = parseFloat(style.lineHeight);
  const rows = lengths ? wrappedRows(style, lineHeight) : null;
  const rowOf = (line) => (rows ? rows[line] : line);
  const topRow = Math.floor(box.scrollTop / lineHeight);
  const first = rows ? lineAtRow(rows, topRow) : Math.min(topRow, lines - 1);
  const lastRow = topRow + Math.ceil(box.clientHeight / lineHeight) + 1;
  const numbers = [];
  for (let n = first; n < lines && rowOf(n) <= lastRow; n += 1) {
    const number = document.createElement("div");
    number.className = "line-number";
    number.textContent = String(n + 1);
    number.style.top = `${(rowOf(n) - rowOf(first)) * lineHeight}px`;
    numbers.push(number);
  }
  column.replaceChildren(...numbers);
  const top = parseFloat(style.paddingTop) + rowOf(first) * lineHeight - box.scrollTop;
  column.style.transform = `translateY(${top}px)`;
  // Stop above a sideways scroll bar, which sits inside the box's border.
  gutter.style.height = `${box.clientHeight}px`;
  gutter.parentElement.style.setProperty("--digits", String(String(lines).length));
}

/** Asks for a draw on the next frame. Drawing reads the box's layout, so it waits until the browser
 * lays out new text anyway instead of forcing that work early on a large input. */
function drawSoon() {
  if (frame === 0) frame = requestAnimationFrame(draw);
}

function recount() {
  const text = box.value;
  const { count, longest } = scan(text);
  lines = count;
  const wrap = longest > WRAP_LIMIT;
  lengths = wrap ? lineLengths(text, count) : null;
  starts = null;
  box.setAttribute("wrap", wrap ? "soft" : "off");
  gutter.parentElement.classList.toggle("is-wrapped", wrap);
  gutter.dataset.lines = String(lines);
  // The status bar shows the same count (spec 013 FR-9).
  box.dispatchEvent(new CustomEvent("lines", { detail: { count: lines } }));
  drawSoon();
}

/** Draws numbers for `textarea` into `gutterElement` and keeps them in step with its text and scroll. */
export function setupLineNumbers(textarea, gutterElement) {
  box = textarea;
  gutter = gutterElement;
  column = document.createElement("div");
  column.className = "line-numbers-column";
  gutter.replaceChildren(column);
  box.addEventListener("input", recount);
  box.addEventListener("scroll", drawSoon);
  // The box changes size with the window and in full screen: more rows may show, or rows re-wrap.
  new ResizeObserver(() => {
    starts = null;
    drawSoon();
  }).observe(box);
  recount();
}

/** Replaces the input text from page code (an opened file), which fires no input event (FR-10). */
export function setInputText(text) {
  box.value = text;
  recount();
}
