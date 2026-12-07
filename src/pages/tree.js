// The tree view (spec 004, RFC-0004). It draws one flat list in document order. Only open rows are in
// the page: opening a row asks the core for its children and inserts them after it; closing it removes
// the rows that belong to it. Only textContent is used, so input text can never run as markup.

const CUT_LENGTH = 80; // FR-5: text values longer than this are cut, with a control for the rest

/**
 * Shows the top-level row in `list`. `loadChildren(index)` returns the direct children of the row
 * at that index; it is called only when the user opens a row (FR-2, FR-3). The tree tools (spec
 * 014) pass `hooks`: `onRows(items)` after rows are added, `onChoose(item)` when a row gets focus.
 */
export function drawTree(list, topRow, loadChildren, hooks = {}) {
  list.treeHooks = hooks;
  const top = rowElement(topRow, true);
  list.replaceChildren(top);
  hooks.onRows?.([top]);
  list.onclick = (event) => handleClick(event, list, loadChildren);
  list.onkeydown = (event) => handleKeydown(event, list, loadChildren);
  // Browsers have no `onfocusin` property, so the listener is added once and reads the hooks of
  // the tree drawn last.
  if (!list.treeChooseWired) {
    list.addEventListener("focusin", (event) => {
      if (event.target.getAttribute("role") === "treeitem") list.treeHooks.onChoose?.(event.target);
    });
    list.treeChooseWired = true;
  }
}

/** The row element for the row at `index`, or null when it is not on screen. */
export function rowAt(list, index) {
  return list.querySelector(`[data-index="${index}"]`);
}

/**
 * Opens the rows in `ancestors` with their children `parts` (from the core, spec 014 FR-7), then
 * makes the row at `index` the active row and scrolls it into view, without taking focus.
 */
export function revealRow(list, ancestors, parts, index) {
  ancestors.forEach((ancestor, i) => {
    const item = rowAt(list, ancestor);
    const next = ancestors[i + 1] ?? index;
    if (!item || (isOpen(item) && rowAt(list, next))) return;
    // A row cut by Expand all is open without the child needed here: open it fully.
    if (isOpen(item)) close(item);
    insertChildren(item, parts[i], list);
  });
  const target = rowAt(list, index);
  if (target) {
    setActive(target, list, false);
    target.scrollIntoView({ block: "nearest" });
  }
  return target;
}

/** Draws `rows`, the first rows of the fully opened document (spec 014 FR-2). */
export function drawFirstRows(list, rows) {
  const last = rows[rows.length - 1].index;
  const items = rows.map((row) => {
    const item = rowElement(row, row.index === 0);
    if (isContainer(row) && row.count > 0 && row.index < last) {
      item.setAttribute("aria-expanded", "true");
    }
    return item;
  });
  list.replaceChildren(...items);
  list.treeHooks.onRows?.(items);
}

/** Closes every row back to the closed top row (spec 014 FR-3). */
export function collapseAll(list) {
  const top = list.firstElementChild;
  if (!top) return;
  close(top);
  setActive(top, list, false);
}

function isOpen(item) {
  return item.getAttribute("aria-expanded") === "true";
}

function rowElement(row, active) {
  const item = document.createElement("li");
  item.setAttribute("role", "treeitem");
  item.setAttribute("aria-level", String(row.depth + 1));
  item.dataset.index = String(row.index);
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
  } else {
    // A clicked value becomes the active row, so its path shows (spec 014 FR-10).
    setActive(item, list);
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
  if (isOpen(item)) {
    close(item);
  } else {
    insertChildren(item, loadChildren(item.treeRow.index), list);
  }
  setActive(item, list);
}

/** Inserts the direct children of the row after it. They are built in one batch. */
function insertChildren(item, children, list) {
  const items = children.map((child) => rowElement(child, false));
  // One fragment, not a spread: a list can have more children than a call takes arguments.
  const batch = document.createDocumentFragment();
  for (const child of items) batch.append(child);
  item.after(batch);
  item.setAttribute("aria-expanded", "true");
  list.treeHooks.onRows?.(items);
}

/** Removes every row inside the item's subtree. Those rows have indexes below the item's end. */
function close(item) {
  const end = item.treeRow.end;
  while (item.nextElementSibling && item.nextElementSibling.treeRow.index < end) {
    item.nextElementSibling.remove();
  }
  item.setAttribute("aria-expanded", "false");
}

/**
 * Makes one row the only row a Tab key press reaches (roving focus), and gives it the keyboard
 * focus unless `focus` is false (search keeps focus in its box, spec 014 FR-7).
 */
function setActive(item, list, focus = true) {
  for (const other of list.querySelectorAll('[tabindex="0"]')) {
    other.tabIndex = -1;
  }
  item.tabIndex = 0;
  if (focus) item.focus();
}
