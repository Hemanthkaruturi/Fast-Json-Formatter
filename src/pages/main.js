// The page: reads the input, checks it, formats it, minifies it and draws its tree. No network calls carry
// the input, nothing is stored, and nothing is logged (CONSTITUTION guardrails). Every action writes into
// the one output panel, and a new action replaces what the panel showed (spec 005, FR-2).

import init, {
  format_json,
  minify_json,
  tree_children_json,
  tree_first_json,
  tree_json,
  tree_path_json,
  tree_reveal_json,
  tree_search_json,
  validate,
} from "./pkg/jsonformatter_web.js";
import { drawTree } from "./tree.js";
import { setupTreeTools } from "./tree-tools.js";
import { drawGraph } from "./graph.js";
import { resetCurrent, runAction } from "./feedback.js";
import { setInputText, setupLineNumbers } from "./line-numbers.js";
import { setupFullScreen } from "./full-screen.js";
import { setVerdict, setupStatusBar, showFile } from "./status-bar.js";

const MAX_BYTES = 100 * 1024 * 1024; // matches the core's limit
const SHOW_LIMIT_BYTES = 5 * 1024 * 1024; // larger results are download only (FR-6)
const READ_FAILURE = "Could not read the file. Pick another file.";

const input = document.getElementById("input-text");
const fileInput = document.getElementById("file-input");
const checkButton = document.getElementById("check-button");
const formatButton = document.getElementById("format-button");
const minifyButton = document.getElementById("minify-button");
const treeButton = document.getElementById("tree-button");
const result = document.getElementById("result");
const outputArea = document.getElementById("output-area");
const outputLabel = document.getElementById("output-label");
const outputText = document.getElementById("output-text");
const outputNote = document.getElementById("output-note");
const downloadLink = document.getElementById("download-link");
const treeView = document.getElementById("tree-view");
const graphView = document.getElementById("graph-view");
const viewSwitch = document.getElementById("view-switch");
const viewButtons = {
  tree: document.getElementById("view-tree"),
  graph: document.getElementById("view-graph"),
};
const fileNameText = document.getElementById("file-name");

// Before the line numbers, which send their first count when set up.
setupStatusBar(document.querySelector(".status-bar"), input);
setupLineNumbers(input, document.querySelector("#input-panel .line-numbers"));
setupFullScreen([document.getElementById("input-panel"), document.getElementById("output-panel")]);
const treeTools = setupTreeTools(treeView);

const FORMAT_OUTPUT = {
  word: "Formatted",
  heading: "Formatted JSON",
  link: "Download formatted file",
  pasted: "formatted.json",
  suffix: ".formatted.json",
};
const MINIFY_OUTPUT = {
  word: "Minified",
  heading: "Minified JSON",
  link: "Download minified file",
  pasted: "minified.json",
  suffix: ".min.json",
};

const ready = init().then(
  () => true,
  () => false,
);

// The file the user opened last, or null once they type in the text box (FR-7 names the download).
let currentFile = null;
// The object URL of the download shown in the panel, revoked when the panel is cleared.
let downloadUrl = null;
// Draws the graph of the last tree the first time Graph is chosen; null once it is drawn or cleared.
let pendingGraph = null;

/** Shows one validator answer in `box`. Only textContent is used, so input text can never run as markup. */
function show(answer, box) {
  // The status bar repeats the verdict; an empty or too-big input has none (spec 013 FR-9).
  setVerdict(answer.kind === "valid" || answer.kind === "invalid" ? answer.kind : null);
  box.replaceChildren();
  const line = document.createElement("div");

  // Valid: one plain line with the item count; the status bar has "Valid JSON" and the size, so
  // together they still say all spec 001 FR-3 asks (spec 013 FR-11).
  if (answer.kind === "valid") {
    box.className = "result note";
    line.textContent = `Top-level items: ${answer.top_level_items.toLocaleString("en-US")}`;
    box.append(line);
    if (answer.repeated_keys.length > 0) {
      const list = document.createElement("ul");
      list.className = "warning";
      for (const rk of answer.repeated_keys) {
        const item = document.createElement("li");
        item.textContent = `Warning: key "${rk.key}" is repeated on line ${rk.line}.`;
        list.append(item);
      }
      box.append(list);
    }
    replayAppear(box);
    return;
  }

  box.className = "result error";
  if (answer.kind === "invalid") {
    line.textContent = `Invalid JSON. Line ${answer.line}, column ${answer.column}: ${answer.message}.`;
  } else if (answer.kind === "empty") {
    line.textContent = "Error: Empty input.";
  } else {
    line.textContent = "File is over 100 MB. It was not read.";
  }
  box.append(line);
  replayAppear(box);
}

/** Restarts the fade-in on each element, so every new result appears, even with an unchanged class (spec 006 FR-5). */
function replayAppear(...elements) {
  for (const element of elements) {
    element.style.animation = "none";
    void element.offsetWidth; // reading the layout makes the browser drop the old animation
    element.style.animation = "";
  }
}

function showMessage(box, text, kind = "error") {
  box.className = `result ${kind}`;
  box.replaceChildren();
  const line = document.createElement("div");
  line.textContent = text;
  box.append(line);
  replayAppear(box);
}

/** Empties the output panel: the message, the text box, the download and the tree. */
function clearOutput() {
  setVerdict(null);
  result.className = "result";
  result.replaceChildren();
  outputArea.hidden = true;
  outputText.value = "";
  outputNote.textContent = "";
  downloadLink.hidden = true;
  treeView.replaceChildren();
  treeTools.stop();
  graphView.replaceChildren();
  pendingGraph = null;
  viewSwitch.hidden = true;
  showView("tree");
  if (downloadUrl !== null) {
    URL.revokeObjectURL(downloadUrl);
    downloadUrl = null;
  }
}

/** The download name: a trailing ".json" is removed and the output's suffix added (FR-7). */
function downloadName(fileName, output) {
  if (fileName === null) return output.pasted;
  return `${fileName.replace(/\.json$/i, "")}${output.suffix}`;
}

/** Shows a result in the panel: the text when it is small enough, and always the download (FR-5, FR-6, FR-7). */
function showOutput(bytes, fileName, output) {
  const blob = new Blob([bytes], { type: "application/json" });
  downloadUrl = URL.createObjectURL(blob);
  outputLabel.textContent = output.heading;
  downloadLink.textContent = output.link;
  downloadLink.href = downloadUrl;
  downloadLink.download = downloadName(fileName, output);
  downloadLink.hidden = false;
  outputArea.hidden = false;
  if (bytes.byteLength <= SHOW_LIMIT_BYTES) {
    outputText.value = new TextDecoder().decode(bytes);
  } else {
    outputNote.textContent =
      "The result is too large to show here (over 5 MB). Download it instead.";
  }
  // No success message: the status bar shows the verdict and size (spec 013 FR-11).
  replayAppear(outputArea);
}

/** Reads the input the user is working on: the opened file if there is one, else the text. */
async function readSource() {
  if (currentFile === null) {
    return { bytes: new TextEncoder().encode(input.value), name: null };
  }
  if (currentFile.size > MAX_BYTES) {
    // Refused before reading, so the contents are never loaded (FR-6).
    return { refusal: { kind: "too_large" } };
  }
  try {
    return {
      bytes: new Uint8Array(await currentFile.arrayBuffer()),
      name: currentFile.name,
    };
  } catch {
    return { failure: READ_FAILURE };
  }
}

/** Gets the input for an action, or shows why it cannot be read and returns null. */
async function inputForAction() {
  if (!(await ready)) {
    showMessage(result, "The checker could not start. Reload the page.");
    return null;
  }
  const source = await readSource();
  if (source.refusal) {
    show(source.refusal, result);
    return null;
  }
  if (source.failure) {
    showMessage(result, source.failure);
    return null;
  }
  return source;
}

function selectedIndent() {
  return document.getElementById("indent").value;
}

async function onCheck() {
  clearOutput();
  const source = await inputForAction();
  if (source) show(validate(source.bytes), result);
}

/** Format and Minify: `run` gets the bytes and returns the validator's answer or the output. */
async function onConvert(run, output) {
  clearOutput();
  const source = await inputForAction();
  if (!source) return;
  const answer = run(source.bytes);
  if (answer.ok) {
    setVerdict("valid");
    showOutput(answer.output, source.name, output);
  } else {
    show(answer, result);
  }
}

/** Show tree: the input is validated again, so a tree only ever comes from valid input (FR-4). */
async function onShowTree() {
  clearOutput();
  const source = await inputForAction();
  if (!source) return;
  const answer = validate(source.bytes);
  if (answer.kind !== "valid") {
    show(answer, result);
    return;
  }
  setVerdict("valid");
  const tree = tree_json(source.bytes);
  if (tree.kind === "tree_not_shown") {
    showMessage(result, "The tree is not shown for input over 5 MB.", "warning");
    return;
  }
  // The tools read the same bytes as the tree, kept until the next Show tree (spec 014 FR-12).
  const bytes = source.bytes;
  treeTools.start({
    search: (query) => tree_search_json(bytes, query),
    reveal: (index) => tree_reveal_json(bytes, index),
    first: (limit) => tree_first_json(bytes, limit),
    path: (index) => tree_path_json(bytes, index),
  });
  drawTree(treeView, tree.rows[0], (index) => tree_json(bytes, index).rows, treeTools.hooks);
  pendingGraph = () =>
    drawGraph(
      graphView,
      tree.rows[0],
      (indexes) => tree_children_json(source.bytes, Uint32Array.from(indexes)),
      show,
    );
  viewSwitch.hidden = false;
}

/** Shows the tree or the graph (spec 009 FR-1); the graph is drawn the first time it is chosen. */
function showView(choice) {
  treeView.hidden = choice !== "tree";
  treeTools.setShown(choice === "tree");
  graphView.hidden = choice !== "graph";
  for (const [name, button] of Object.entries(viewButtons)) {
    button.setAttribute("aria-pressed", String(name === choice));
  }
  if (choice === "graph" && pendingGraph) {
    const draw = pendingGraph;
    pendingGraph = null;
    draw();
  }
}

input.addEventListener("input", () => {
  currentFile = null;
  fileNameText.textContent = "";
});

// Opening a file only loads it; the check runs when the user presses Check JSON (spec 001, amended).
// A file of 5 MB or less also shows its text in the input box (spec 001 FR-2); larger files leave it empty.
fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0] ?? null;
  currentFile = file;
  // The picker's own "file chosen" text is hidden with the input, so the page shows the name (spec 007).
  fileNameText.textContent = file ? file.name : "";
  clearOutput();
  resetCurrent();
  if (file === null) return;
  let text = "";
  if (file.size <= SHOW_LIMIT_BYTES) {
    try {
      text = await file.text();
    } catch {
      showMessage(result, READ_FAILURE);
      return;
    }
  }
  // The user may have picked another file while this one was read; only the latest file is shown.
  if (currentFile !== file) return;
  setInputText(text);
  showFile(file.size > SHOW_LIMIT_BYTES ? file.name : null, file.size);
});

// Every action runs through runAction, which shows the busy and current marks (spec 007).
checkButton.addEventListener("click", () => runAction(checkButton, onCheck));
formatButton.addEventListener("click", () =>
  runAction(formatButton, () =>
    onConvert((bytes) => format_json(bytes, selectedIndent()), FORMAT_OUTPUT),
  ),
);
minifyButton.addEventListener("click", () =>
  runAction(minifyButton, () => onConvert((bytes) => minify_json(bytes), MINIFY_OUTPUT)),
);
treeButton.addEventListener("click", () => runAction(treeButton, onShowTree));
for (const [choice, button] of Object.entries(viewButtons)) {
  button.addEventListener("click", () => showView(choice));
}

// The theme button (spec 005 FR-12, spec 013 FR-5). It switches to the other theme; the choice overrides
// the computer's setting and is saved in this browser only: the value is "light" or "dark", never the
// input (FR-9).
const THEME_KEY = "theme";
const themeToggle = document.getElementById("theme-toggle");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
let themeChoice = null;

/** The theme on screen: the saved choice, else the computer's setting. */
function shownTheme() {
  return themeChoice ?? (systemDark.matches ? "dark" : "light");
}

function applyTheme(choice) {
  themeChoice = choice;
  const root = document.documentElement;
  root.classList.remove("theme-light", "theme-dark");
  if (choice) root.classList.add(`theme-${choice}`);
  const other = shownTheme() === "dark" ? "light" : "dark";
  const name = `Switch to ${other} theme`;
  themeToggle.setAttribute("aria-label", name);
  themeToggle.title = name;
  themeToggle.dataset.shown = shownTheme();
}

function savedTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch (error) {
    // Storage can be blocked. The page still works; the choice lasts for this visit only.
    console.warn("The colour choice cannot be read:", error.name);
    return null;
  }
}

function saveTheme(choice) {
  try {
    localStorage.setItem(THEME_KEY, choice);
  } catch (error) {
    console.warn("The colour choice cannot be saved:", error.name);
  }
}

themeToggle.addEventListener("click", () => {
  const next = shownTheme() === "dark" ? "light" : "dark";
  applyTheme(next);
  saveTheme(next);
});
// With no saved choice, the button follows the computer when its setting changes.
systemDark.addEventListener("change", () => applyTheme(themeChoice));

applyTheme(savedTheme());
