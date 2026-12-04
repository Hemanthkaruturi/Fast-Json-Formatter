// The page: reads the input, checks it and formats it. No network calls carry the input,
// nothing is stored, and nothing is logged (CONSTITUTION guardrails).

import init, { format_json, validate } from "./pkg/jsonformatter_web.js";

const MAX_BYTES = 100 * 1024 * 1024; // matches the core's limit
const SHOW_LIMIT_BYTES = 5 * 1024 * 1024; // larger results are download only (FR-6)

const input = document.getElementById("input-text");
const checkButton = document.getElementById("check-button");
const fileInput = document.getElementById("file-input");
const result = document.getElementById("result");
const formatButton = document.getElementById("format-button");
const formatResult = document.getElementById("format-result");
const outputArea = document.getElementById("output-area");
const outputText = document.getElementById("output-text");
const outputNote = document.getElementById("output-note");
const downloadLink = document.getElementById("download-link");

let ready = init().then(
  () => true,
  () => false,
);

// The file the user opened last, or null once they type in the text box (FR-7 names the download).
let currentFile = null;
let downloadUrl = null;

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

function showMessage(box, text) {
  box.className = "result error";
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
  show(validate(bytes), result);
}

/** The name of the download: a trailing ".json" is removed, then ".formatted.json" is added (FR-7). */
function downloadName(fileName) {
  if (fileName === null) return "formatted.json";
  return `${fileName.replace(/\.json$/i, "")}.formatted.json`;
}

function clearOutput() {
  outputArea.hidden = true;
  outputText.value = "";
  outputNote.textContent = "";
  downloadLink.hidden = true;
  if (downloadUrl !== null) {
    URL.revokeObjectURL(downloadUrl);
    downloadUrl = null;
  }
}

/** Shows a formatted result: the text when it is small enough, and always the download (FR-5, FR-6, FR-7). */
function showOutput(output, fileName) {
  clearOutput();
  const blob = new Blob([output], { type: "application/json" });
  downloadUrl = URL.createObjectURL(blob);
  downloadLink.href = downloadUrl;
  downloadLink.download = downloadName(fileName);
  downloadLink.hidden = false;
  outputArea.hidden = false;
  if (output.byteLength <= SHOW_LIMIT_BYTES) {
    outputText.value = new TextDecoder().decode(output);
    outputNote.textContent = "";
  } else {
    outputNote.textContent =
      "The result is too large to show here (over 5 MB). Download it instead.";
  }
  formatResult.className = "result valid";
  formatResult.replaceChildren();
  const line = document.createElement("div");
  line.textContent = `Formatted. Size: ${formatSize(output.byteLength)}.`;
  formatResult.append(line);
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

async function formatInput() {
  clearOutput();
  if (!(await ready)) {
    showMessage(formatResult, "The checker could not start. Reload the page.");
    return;
  }
  const source = await readSource();
  if (source.refusal) {
    show(source.refusal, formatResult);
    return;
  }
  if (source.failure) {
    showMessage(formatResult, source.failure);
    return;
  }
  const indent = document.querySelector('input[name="indent"]:checked').value;
  const answer = format_json(source.bytes, indent);
  if (answer.kind === "formatted") {
    showOutput(answer.output, source.name);
  } else {
    show(answer, formatResult);
  }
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

formatButton.addEventListener("click", formatInput);
