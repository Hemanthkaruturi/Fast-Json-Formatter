// The tree tools (spec 014, RFC-0010): search, Expand all, Collapse all and the chosen row's path.
// The core does the whole-document work; this file only shows its answers. Search text and paths are
// shown with textContent only, and never stored or logged (constitution).

import { collapseAll, drawFirstRows, revealRow, rowAt } from "./tree.js";

const EXPAND_LIMIT = 5000; // FR-2
const SEARCH_PAUSE_MS = 300; // FR-5
const MIN_QUERY_LENGTH = 2; // FR-5
const COPY_NOTE_MS = 4000; // FR-11
const COPY_LABEL = "Copy path";
const FAILURE = "The tree tools could not run on this input.";

const byId = (id) => document.getElementById(id);

/**
 * Wires the bar to the tree in `list`. Returns `start(core)` for each new tree, where `core` holds
 * `search(query)`, `reveal(index)`, `first(limit)` and `path(index)`; `stop()`; `setShown(shown)`;
 * and the `hooks` to pass to drawTree.
 */
export function setupTreeTools(list) {
  const el = {
    bar: byId("tree-tools"),
    search: byId("tree-search"),
    status: byId("tree-search-status"),
    previous: byId("tree-previous"),
    next: byId("tree-next"),
    expand: byId("tree-expand"),
    collapse: byId("tree-collapse"),
    note: byId("tree-note"),
    pathLine: byId("tree-path"),
    pathText: byId("tree-path-text"),
    copy: byId("tree-copy"),
    copyLabel: byId("tree-copy-label"),
    copyStatus: byId("tree-copy-status"),
  };
  let core = null; // the current document's calls; null while no tree is shown
  let found = noSearch();
  let searchTimer = null;
  let copyTimer = null;
  let revealRequest = 0;

  /** Runs a user action; a failure from the core is shown in the bar and the tree stays usable. */
  const guarded =
    (action) =>
    (...args) => {
      if (!core) return;
      try {
        action(...args);
      } catch {
        clearSearch();
        el.status.textContent = FAILURE;
      }
    };

  function clearSearch() {
    found = noSearch();
    el.status.textContent = "";
    for (const span of list.querySelectorAll(".key, .value")) {
      // Back to one text node: the marks wrap pieces of the same text.
      if (span.querySelector("mark")) span.replaceChildren(span.textContent);
    }
  }

  function runSearch() {
    clearTimeout(searchTimer);
    searchTimer = null;
    const query = el.search.value;
    clearSearch();
    if (query.length < MIN_QUERY_LENGTH) return;
    const answer = core.search(query);
    if (!answer.ok) throw new Error(answer.kind);
    found = { query: query.toLowerCase(), matches: answer.matches, set: new Set(answer.matches) };
    if (found.matches.length === 0) {
      el.status.textContent = "No matches";
      return;
    }
    for (const item of list.children) markRow(item, found);
    goTo(0);
  }

  /**
   * Shows the count at once, then opens the way to the match after the count is painted: opening a
   * list of tens of thousands of rows takes seconds, as it does by hand (spec 014 NFR-1). Only the
   * latest request is opened when several come quickly.
   */
  function goTo(position) {
    const previousIndex = found.matches[found.current];
    found.current = position;
    el.status.textContent = `${position + 1} of ${found.matches.length}`;
    const request = (revealRequest += 1);
    const search = found;
    requestAnimationFrame(() =>
      setTimeout(
        guarded(() => {
          if (request === revealRequest && search === found) reveal(previousIndex);
        }),
      ),
    );
  }

  function reveal(previousIndex) {
    const index = found.matches[found.current];
    const answer = core.reveal(index);
    if (!answer.ok) throw new Error(answer.kind);
    revealRow(list, answer.ancestors, answer.parts, index);
    const previous = rowAt(list, previousIndex);
    if (previous) markRow(previous, found);
    const target = rowAt(list, index);
    if (target) markRow(target, found);
  }

  /** Next or previous match, wrapping round (FR-6); a pending search runs first. */
  function step(direction) {
    if (searchTimer !== null) {
      runSearch();
      return;
    }
    const count = found.matches.length;
    if (count === 0) return;
    goTo((found.current + direction + count) % count);
  }

  function expandAll() {
    const answer = core.first(EXPAND_LIMIT);
    if (!answer.ok) throw new Error(answer.kind);
    drawFirstRows(list, answer.rows);
    el.note.hidden = !answer.more;
  }

  function showPath(item) {
    const answer = core.path(item.treeRow.index);
    if (!answer.ok) throw new Error(answer.kind);
    el.pathText.textContent = answer.path;
    el.pathLine.hidden = false;
  }

  async function copyPath() {
    const text = el.pathText.textContent;
    try {
      await navigator.clipboard.writeText(text);
      showCopyResult("Copied", true);
    } catch {
      // The browser refused the clipboard: select the path so it can be copied by hand (FR-11).
      const range = document.createRange();
      range.selectNodeContents(el.pathText);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      showCopyResult("Copy failed", false);
    }
  }

  function showCopyResult(text, copied) {
    clearTimeout(copyTimer);
    el.copyLabel.textContent = text;
    el.copy.classList.toggle("copied", copied);
    el.copyStatus.textContent = text;
    copyTimer = setTimeout(resetCopy, COPY_NOTE_MS);
  }

  function resetCopy() {
    clearTimeout(copyTimer);
    el.copyLabel.textContent = COPY_LABEL;
    el.copy.classList.remove("copied");
    el.copyStatus.textContent = "";
  }

  function reset() {
    clearTimeout(searchTimer);
    searchTimer = null;
    el.search.value = "";
    clearSearch();
    el.note.hidden = true;
    el.pathLine.hidden = true;
    el.pathText.textContent = "";
    resetCopy();
  }

  el.search.addEventListener("input", () => {
    clearTimeout(searchTimer);
    if (el.search.value.length < MIN_QUERY_LENGTH) {
      searchTimer = null;
      clearSearch();
      return;
    }
    searchTimer = setTimeout(guarded(runSearch), SEARCH_PAUSE_MS);
  });
  el.search.addEventListener(
    "keydown",
    guarded((event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        step(event.shiftKey ? -1 : 1);
      } else if (event.key === "Escape") {
        clearTimeout(searchTimer);
        searchTimer = null;
        el.search.value = "";
        clearSearch();
      }
    }),
  );
  el.next.addEventListener(
    "click",
    guarded(() => step(1)),
  );
  el.previous.addEventListener(
    "click",
    guarded(() => step(-1)),
  );
  el.expand.addEventListener("click", guarded(expandAll));
  el.collapse.addEventListener(
    "click",
    guarded(() => {
      collapseAll(list);
      el.note.hidden = true;
    }),
  );
  el.copy.addEventListener("click", copyPath);

  return {
    start(calls) {
      core = calls;
      reset();
      el.bar.hidden = false;
    },
    stop() {
      core = null;
      reset();
      el.bar.hidden = true;
    },
    setShown(shown) {
      el.bar.hidden = !(shown && core);
    },
    hooks: {
      onRows: (items) => {
        // New rows have no marks yet, so only matching rows need work (a list can add 70,000 rows).
        for (const item of items) {
          if (found.set.has(item.treeRow.index)) markRow(item, found);
        }
      },
      onChoose: guarded(showPath),
    },
  };
}

function noSearch() {
  return { query: "", matches: [], set: new Set(), current: -1 };
}

/** Marks the matching text in a row's key and value, the current match more strongly (FR-8). */
function markRow(item, found) {
  const matched = found.set.has(item.treeRow.index);
  const current = matched && found.matches[found.current] === item.treeRow.index;
  for (const span of item.querySelectorAll(".key, .value")) {
    const text = span.textContent;
    if (!matched) {
      if (span.querySelector("mark")) span.textContent = text;
      continue;
    }
    span.replaceChildren(...markedPieces(text, found.query, current));
  }
}

/** The text split into plain parts and <mark> parts. Text whose lower case changes its length is
 * left unmarked; the row still counts as a match. */
function markedPieces(text, query, current) {
  const lower = text.toLowerCase();
  if (lower.length !== text.length) return [text];
  const pieces = [];
  let from = 0;
  for (let at = lower.indexOf(query); at !== -1; at = lower.indexOf(query, at + query.length)) {
    if (at > from) pieces.push(text.slice(from, at));
    const mark = document.createElement("mark");
    mark.textContent = text.slice(at, at + query.length);
    if (current) mark.className = "current";
    pieces.push(mark);
    from = at + query.length;
  }
  if (from < text.length) pieces.push(text.slice(from));
  return pieces;
}
