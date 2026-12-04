// The tree view (spec 004, RFC-0004). It draws one flat list in document order. Only open rows are in
// the page: opening a row asks the core for its children and inserts them after it; closing it removes
// the rows that belong to it. Only textContent is used, so input text can never run as markup.

const CUT_LENGTH = 80; // FR-5: text values longer than this are cut, with a control for the rest

/**
 * Shows the top-level row in `list`. `loadChildren(index)` returns the direct children of the row
 * at that index; it is called only when the user opens a row (FR-2, FR-3).
 */
export function drawTree(list, topRow, loadChildren) {
  list.replaceChildren(rowElement(topRow, true));
  list.onclick = (event) => handleClick(event, list, loadChildren);
  list.onkeydown = (event) => handleKeydown(event, list, loadChildren);
}

function rowElement(row, active) {
  const item = document.createElement("li");
  item.setAttribute("role", "treeitem");
  item.setAttribute("aria-level", String(row.depth + 1));
  item.treeRow = row;
  item.style.setProperty("--depth", String(row.depth));
  item.tabIndex = active ? 0 : -1;

  if (row.key !== null) {
    item.append(textSpan(`${row.key}: `, "key"));
  }
  if (isContainer(row)) {
    item.setAttribute("aria-expanded", "false");
    item.append(textSpan(`${row.type} (${countText(row)})`));
  } else {
    item.append(valueElements(row));
  }
  if (row.repeated) {
    item.append(textSpan(" (repeated key)", "repeat"));
  }
  return item;
}

function valueElements(row) {
  const fragment = document.createDocumentFragment();
  const { shown, cut } = cutValue(row);
  fragment.append(valueSpan(row, shown));
  fragment.append(textSpan(` (${row.type})`, "type"));
  if (cut) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "show-all";
    button.textContent = "Show the whole value";
    fragment.append(button);
  }
  return fragment;
}

/** A value's text, cut at 80 characters with "…" (FR-5); the graph shows the same (spec 009 FR-3). */
export function cutValue(row) {
  const content = row.type === "string" ? row.text.slice(1, -1) : row.text;
  const cut = content.length > CUT_LENGTH;
  const shown = cut ? `${quoteOf(row)}${content.slice(0, CUT_LENGTH)}…` : row.text;
  return { shown, cut };
}

/** A value in its type's colour (spec 007 FR-10). */
export function valueSpan(row, text) {
  return textSpan(text, `value value-${valueKind(row)}`);
}

/** The colour group of a value (spec 007 FR-10): the core calls true, false and null all "literal". */
function valueKind(row) {
  if (row.type !== "literal") return row.type;
  return row.text === "null" ? "null" : "boolean";
}

/** Strings keep their opening quote when cut, so the text reads as a string. */
function quoteOf(row) {
  return row.type === "string" ? '"' : "";
}

export function textSpan(text, className) {
  const span = document.createElement("span");
  span.textContent = text;
  if (className) span.className = className;
  return span;
}

export function isContainer(row) {
  return row.type === "object" || row.type === "array";
}

function countText(row) {
  const unit = row.type === "array" ? "item" : "key";
  return `${row.count} ${unit}${row.count === 1 ? "" : "s"}`;
}

function handleClick(event, list, loadChildren) {
  const item = event.target.closest('[role="treeitem"]');
  if (!item) return;
  if (event.target.classList.contains("show-all")) {
    event.stopPropagation();
    showWholeValue(item);
    return;
  }
  if (isContainer(item.treeRow)) {
    toggle(item, list, loadChildren);
  }
}

function showWholeValue(item) {
  item.querySelector(".value").textContent = item.treeRow.text;
  item.querySelector(".show-all").remove();
}

function handleKeydown(event, list, loadChildren) {
  // Keys pressed on a control inside a row (such as "Show the whole value") are left to that control.
  if (event.target.getAttribute("role") !== "treeitem") return;
  const item = event.target;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    const next = event.key === "ArrowDown" ? item.nextElementSibling : item.previousElementSibling;
    if (next) {
      event.preventDefault();
      setActive(next, list);
    }
  } else if (event.key === "Enter") {
    event.preventDefault();
    if (isContainer(item.treeRow)) {
      toggle(item, list, loadChildren);
    }
  }
}

function toggle(item, list, loadChildren) {
  if (item.getAttribute("aria-expanded") === "true") {
    close(item);
  } else {
    open(item, loadChildren);
  }
  setActive(item, list);
}

/** Inserts the direct children of the row after it. They are built in one batch. */
function open(item, loadChildren) {
  const batch = document.createDocumentFragment();
  for (const child of loadChildren(item.treeRow.index)) {
    batch.append(rowElement(child, false));
  }
  item.after(batch);
  item.setAttribute("aria-expanded", "true");
}

/** Removes every row inside the item's subtree. Those rows have indexes below the item's end. */
function close(item) {
  const end = item.treeRow.end;
  while (item.nextElementSibling && item.nextElementSibling.treeRow.index < end) {
    item.nextElementSibling.remove();
  }
  item.setAttribute("aria-expanded", "false");
}

/** Gives the keyboard focus to one row: the only row a Tab key press reaches (roving focus). */
function setActive(item, list) {
  for (const other of list.querySelectorAll('[tabindex="0"]')) {
    other.tabIndex = -1;
  }
  item.tabIndex = 0;
  item.focus();
}
