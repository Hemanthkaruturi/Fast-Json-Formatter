// The graph view (spec 009, RFC-0009): the same rows as the tree, drawn as boxes joined by lines,
// left to right. A box lists its first 20 children; objects and lists among them open as boxes of
// their own. Children are asked for once per level, many boxes at a time (FR-11), and kept in
// memory until the next Show tree. Only textContent is used, so input text can never run as markup.

import { cutValue, isContainer, textSpan, valueSpan } from "./tree.js";
import { createViewport } from "./graph-view.js";

const PAGE = 20; // FR-6: children listed per box, and per "+ N more" press
const FIRST_DRAW_BOXES = 100; // FR-7
const FIRST_DRAW_LEVELS = 2; // FR-7: the top box, its children and their children
const GAP_X = 72; // px between columns
const GAP_Y = 24; // px between boxes in a column
const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Draws the graph of the document whose top row is `topRow` in `viewport`.
 * `loadParts(indexes)` returns the tree answer for the children of several rows at once;
 * `showFailure(answer, element)` writes the validator's message for an answer that is not ok.
 */
export function drawGraph(viewport, topRow, loadParts, showFailure) {
  const world = document.createElement("div");
  world.className = "graph-world";
  const links = document.createElementNS(SVG_NS, "svg");
  links.classList.add("graph-links");
  links.setAttribute("aria-hidden", "true");
  world.append(links);

  const graph = { world, links, loadParts, showFailure };
  graph.view = createViewport(viewport, world);
  graph.root = newBox(graph, topRow, isContainer(topRow) ? countLabel(topRow) : null);
  if (isContainer(topRow)) {
    fill(graph, [graph.root]);
    openFirstLevels(graph);
  } else {
    const line = document.createElement("li");
    line.append(valueSpan(topRow, cutValue(topRow).shown));
    graph.root.list.append(line);
  }
  layout(graph);
  graph.view.home();
  world.addEventListener("click", (event) => handleClick(graph, event));
}

function newBox(graph, row, label) {
  const el = document.createElement("div");
  el.className = `graph-box graph-${isContainer(row) ? row.type : "value"}`;
  if (label !== null) el.append(textSpan(label, "graph-head"));
  const list = document.createElement("ul");
  list.className = "graph-list";
  el.append(list);
  graph.world.append(el);
  const box = { row, el, list, kids: [], shown: 0, open: new Map(), dot: null };
  el.graphBox = box;
  return box;
}

/** Lists the first children of each box, asking for all of them in one read (FR-6, FR-11). */
function fill(graph, boxes) {
  const answer = graph.loadParts(boxes.map((box) => box.row.index));
  boxes.forEach((box, i) => {
    if (!answer.ok) {
      const line = document.createElement("li");
      graph.showFailure(answer, line);
      box.list.replaceChildren(line);
      return;
    }
    box.kids = answer.parts[i];
    if (box.kids.length === 0) {
      const line = document.createElement("li");
      line.append(textSpan("empty", "count"));
      box.list.append(line);
    }
    showMore(box);
  });
}

function showMore(box) {
  box.list.querySelector(".graph-more")?.parentElement.remove();
  const end = Math.min(box.kids.length, box.shown + PAGE);
  for (let i = box.shown; i < end; i += 1) box.list.append(childLine(box.kids[i], i));
  box.shown = end;
  if (end < box.kids.length) {
    const line = document.createElement("li");
    const more = document.createElement("button");
    more.type = "button";
    more.className = "graph-more";
    more.textContent = `+ ${box.kids.length - end} more`;
    line.append(more);
    box.list.append(line);
  }
}

/** One child: "key: value" for a simple value, "key {n}" or "key [n]" with a dot for the rest (FR-3). */
function childLine(row, position) {
  const line = document.createElement("li");
  const key = row.key ?? String(position);
  line.append(textSpan(key, "key"));
  if (isContainer(row)) {
    line.append(textSpan(` ${countLabel(row)}`, "count"));
  } else {
    line.append(textSpan(": "), valueSpan(row, cutValue(row).shown));
  }
  if (row.repeated) line.append(textSpan(" (repeated key)", "repeat"));
  if (isContainer(row)) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "graph-dot";
    dot.graphRow = row;
    dot.graphKey = key;
    markDot(dot, false);
    line.append(dot);
  }
  return line;
}

function countLabel(row) {
  return row.type === "array" ? `[${row.count}]` : `{${row.count}}`;
}

function markDot(dot, open) {
  dot.setAttribute("aria-expanded", String(open));
  dot.setAttribute("aria-label", `${open ? "Close" : "Open"} ${dot.graphKey}`);
}

/** Opens the box of the child behind `dot`; its children are listed by `fill`. */
function openChild(graph, parent, dot) {
  const row = dot.graphRow;
  const child = newBox(graph, row, `${dot.graphKey} ${countLabel(row)}`);
  child.dot = dot;
  parent.open.set(row.index, child);
  markDot(dot, true);
  return child;
}

function closeChild(parent, child) {
  for (const inner of child.open.values()) closeChild(child, inner);
  child.el.remove();
  parent.open.delete(child.row.index);
  markDot(child.dot, false);
}

/** FR-7: level by level, in document order, until two levels are open or 100 boxes are drawn. */
function openFirstLevels(graph) {
  let level = [graph.root];
  let count = 1;
  for (let depth = 0; depth < FIRST_DRAW_LEVELS && count < FIRST_DRAW_BOXES; depth += 1) {
    const next = [];
    for (const box of level) {
      for (const dot of box.list.querySelectorAll(".graph-dot")) {
        if (count >= FIRST_DRAW_BOXES) break;
        next.push(openChild(graph, box, dot));
        count += 1;
      }
    }
    if (next.length === 0) break;
    fill(graph, next);
    level = next;
  }
}

function handleClick(graph, event) {
  const box = event.target.closest(".graph-box")?.graphBox;
  if (!box) return;
  const oldTop = box.el.offsetTop;
  if (event.target.classList.contains("graph-dot")) {
    const child = box.open.get(event.target.graphRow.index);
    if (child) {
      closeChild(box, child);
    } else {
      fill(graph, [openChild(graph, box, event.target)]);
    }
  } else if (event.target.classList.contains("graph-more")) {
    showMore(box);
    box.list.lastElementChild.querySelector(".graph-more")?.focus();
  } else {
    return;
  }
  layout(graph);
  graph.view.keepPlace(box.el, oldTop);
}

/** Places every box (FR-2): columns by depth; each box level with the first of its open children,
 * so a long list reads from the top, beside its first children. */
function layout(graph) {
  const width = graph.root.el.offsetWidth;
  measure(graph.root);
  place(graph.root, 0, 0, width);
  const paths = [];
  let right = 0;
  let bottom = 0;
  forEachBox(graph.root, (box) => {
    right = Math.max(right, box.x + width);
    bottom = Math.max(bottom, box.top + box.h);
    for (const child of box.open.values()) paths.push(linkPath(box, child, width));
  });
  graph.links.replaceChildren(...paths);
  graph.links.setAttribute("width", String(right));
  graph.links.setAttribute("height", String(bottom));
  graph.view.setBounds(right, bottom);
}

function openKids(box) {
  return [...box.open.values()].sort((a, b) => a.row.index - b.row.index);
}

function measure(box) {
  box.h = box.el.offsetHeight;
  const kids = openKids(box);
  for (const kid of kids) measure(kid);
  box.kidsH = kids.reduce((sum, kid) => sum + kid.H, 0) + GAP_Y * Math.max(kids.length - 1, 0);
  box.H = Math.max(box.h, box.kidsH);
}

function place(box, x, top, width) {
  box.x = x;
  box.top = top;
  box.el.style.left = `${x}px`;
  box.el.style.top = `${box.top}px`;
  let y = top;
  for (const kid of openKids(box)) {
    place(kid, x + width + GAP_X, y, width);
    y += kid.H + GAP_Y;
  }
}

function forEachBox(box, visit) {
  visit(box);
  for (const kid of box.open.values()) forEachBox(kid, visit);
}

/** A curve from the child's dot, on the parent's right edge, to the child's header (FR-4). */
function linkPath(parent, child, width) {
  const x1 = parent.x + width;
  const y1 = parent.top + child.dot.offsetTop + child.dot.offsetHeight / 2;
  const x2 = child.x;
  const head = child.el.firstElementChild;
  const y2 = child.top + head.offsetTop + head.offsetHeight / 2;
  const bend = GAP_X / 2;
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`);
  return path;
}
