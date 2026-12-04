// The page: reads the input, checks it, formats it and minifies it. No network calls carry the input,
// nothing is stored, and nothing is logged (CONSTITUTION guardrails).

import init, { format_json, minify_json, tree_json, validate } from "./pkg/jsonformatter_web.js";
import { drawTree } from "./tree.js";

const MAX_BYTES = 100 * 1024 * 1024; // matches the core's limit
const SHOW_LIMIT_BYTES = 5 * 1024 * 1024; // larger results are download only (FR-6)

const input = document.getElementById("input-text");
const checkButton = document.getElementById("check-button");
const fileInput = document.getElementById("file-input");
const result = document.getElementById("result");
const formatButton = document.getElementById("format-button");
const minifyButton = document.getElementById("minify-button");
const treeResult = document.getElementById("tree-result");
const treeView = document.getElementById("tree-view");

/** One output section (Format or Minify): its result line, text box, note and download link. */
function outputSection(ids, names, label) {
  return {
    result: document.getElementById(ids.result),
    area: document.getElementById(ids.area),
    text: document.getElementById(ids.text),
    note: document.getElementById(ids.note),
    link: document.getElementById(ids.link),
    names,
    label,
    downloadUrl: null,
  };
}

const formatSection = outputSection(
  {
    result: "format-result",
    area: "output-area",
    text: "output-text",
    note: "output-note",
    link: "download-link",
  },
  { pasted: "formatted.json", suffix: ".formatted.json" },
  "Formatted",
);
const minifySection = outputSection(
  {
    result: "minify-result",
    area: "minify-output-area",
    text: "minify-output-text",
    note: "minify-output-note",
    link: "minify-download-link",
  },
  { pasted: "minified.json", suffix: ".min.json" },
  "Minified",
);

let ready = init().then(
  () => true,
  () => false,
);

// The file the user opened last, or null once they type in the text box (FR-7 names the download).
let currentFile = null;

/** Human-readable size, e.g. "1.6 MB". */
function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Shows one answer in `box`. Only textContent is used, so input text can never run as markup. */
function show(answer, box) {
  box.replaceChildren();
  const line = document.createElement("div");

  if (answer.kind === "valid") {
    box.className = "result valid";
    line.textContent =
      `Valid. Size: ${formatSize(answer.size_bytes)}. ` +
      `Top-level items: ${answer.top_level_items}.`;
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
}

function showMessage(box, text, kind = "error") {
  box.className = `result ${kind}`;
  box.replaceChildren();
  const line = document.createElement("div");
  line.textContent = text;
  box.append(line);
}

async function checkBytes(bytes) {
  if (!(await ready)) {
    showMessage(result, "The checker could not start. Reload the page.");
    return;
  }
  const answer = validate(bytes);
  show(answer, result);
  showTree(bytes, answer);
}

function clearTree() {
  treeView.replaceChildren();
  treeResult.className = "output-note";
  treeResult.replaceChildren();
}

/** Draws the tree for valid input of up to 5 MB, and says so when the input is too big (FR-1, FR-9). */
function showTree(bytes, answer) {
  clearTree();
  if (answer.kind !== "valid") return;
  const tree = tree_json(bytes);
  if (tree.kind === "tree_not_shown") {
    treeResult.textContent = "The tree is not shown for input over 5 MB.";
    return;
  }
  drawTree(treeView, tree.rows[0], (index) => tree_json(bytes, index).rows);
}

/** The download name: a trailing ".json" is removed and the section's suffix added (FR-7). */
function downloadName(fileName, names) {
  if (fileName === null) return names.pasted;
  return `${fileName.replace(/\.json$/i, "")}${names.suffix}`;
}

function clearOutput(section) {
  section.area.hidden = true;
  section.text.value = "";
  section.note.textContent = "";
  section.link.hidden = true;
  if (section.downloadUrl !== null) {
    URL.revokeObjectURL(section.downloadUrl);
    section.downloadUrl = null;
  }
}

/** Shows a result: the text when it is small enough, and always the download (FR-5, FR-6, FR-7). */
function showOutput(section, output, fileName) {
  clearOutput(section);
  const blob = new Blob([output], { type: "application/json" });
  section.downloadUrl = URL.createObjectURL(blob);
  section.link.href = section.downloadUrl;
  section.link.download = downloadName(fileName, section.names);
  section.link.hidden = false;
  section.area.hidden = false;
  if (output.byteLength <= SHOW_LIMIT_BYTES) {
    section.text.value = new TextDecoder().decode(output);
  } else {
    section.note.textContent =
      "The result is too large to show here (over 5 MB). Download it instead.";
  }
  showMessage(section.result, `${section.label}. Size: ${formatSize(output.byteLength)}.`, "valid");
}

/** Reads the input the user is working on: the opened file if there is one, else the text. */
async function readSource() {
  if (currentFile === null) {
    return { bytes: new TextEncoder().encode(input.value), name: null };
  }
  if (currentFile.size > MAX_BYTES) {
    return { refusal: { kind: "too_large" } };
  }
  try {
    return {
      bytes: new Uint8Array(await currentFile.arrayBuffer()),
      name: currentFile.name,
    };
  } catch {
    return { failure: "Could not read the file. Pick another file." };
  }
}

/** Runs one action on the input and shows its result in `section`. `run` gets the bytes. */
async function runOnInput(section, run) {
  clearOutput(section);
  if (!(await ready)) {
    showMessage(section.result, "The checker could not start. Reload the page.");
    return;
  }
  const source = await readSource();
  if (source.refusal) {
    show(source.refusal, section.result);
    return;
  }
  if (source.failure) {
    showMessage(section.result, source.failure);
    return;
  }
  const answer = run(source.bytes);
  if (answer.ok) {
    showOutput(section, answer.output, source.name);
  } else {
    show(answer, section.result);
  }
}

function selectedIndent() {
  return document.querySelector('input[name="indent"]:checked').value;
}

checkButton.addEventListener("click", () => {
  checkBytes(new TextEncoder().encode(input.value));
});

input.addEventListener("input", () => {
  currentFile = null;
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) {
    currentFile = null;
    return;
  }
  currentFile = file;
  clearTree();
  if (file.size > MAX_BYTES) {
    // Refused before reading, so the contents are never loaded (FR-6).
    show({ kind: "too_large" }, result);
    return;
  }
  let bytes;
  try {
    bytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    showMessage(result, "Could not read the file. Pick another file.");
    return;
  }
  await checkBytes(bytes);
});

formatButton.addEventListener("click", () =>
  runOnInput(formatSection, (bytes) => format_json(bytes, selectedIndent())),
);

minifyButton.addEventListener("click", () =>
  runOnInput(minifySection, (bytes) => minify_json(bytes)),
);
