// The page: reads the input and shows the answer. No network calls carry the input,
// nothing is stored, and nothing is logged (CONSTITUTION guardrails).

import init, { validate } from "./pkg/jsonformatter_web.js";

const MAX_BYTES = 100 * 1024 * 1024; // matches the core's limit

const input = document.getElementById("input-text");
const checkButton = document.getElementById("check-button");
const fileInput = document.getElementById("file-input");
const result = document.getElementById("result");

let ready = init().then(
  () => true,
  () => false,
);

/** Human-readable size, e.g. "1.6 MB". */
function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Shows one answer. Only textContent is used, so input text can never run as markup. */
function show(answer) {
  result.replaceChildren();
  const box = document.createElement("div");

  if (answer.kind === "valid") {
    result.className = "result valid";
    box.textContent =
      `Valid. Size: ${formatSize(answer.size_bytes)}. ` +
      `Top-level items: ${answer.top_level_items}.`;
    result.append(box);
    if (answer.repeated_keys.length > 0) {
      const list = document.createElement("ul");
      list.className = "warning";
      for (const rk of answer.repeated_keys) {
        const item = document.createElement("li");
        item.textContent = `Warning: key "${rk.key}" is repeated on line ${rk.line}.`;
        list.append(item);
      }
      result.append(list);
    }
    return;
  }

  result.className = "result error";
  if (answer.kind === "invalid") {
    box.textContent = `Invalid JSON. Line ${answer.line}, column ${answer.column}: ${answer.message}.`;
  } else if (answer.kind === "empty") {
    box.textContent = "Error: Empty input.";
  } else {
    box.textContent = "File is over 100 MB. It was not read.";
  }
  result.append(box);
}

function showMessage(text) {
  result.className = "result error";
  result.replaceChildren();
  const box = document.createElement("div");
  box.textContent = text;
  result.append(box);
}

async function checkBytes(bytes) {
  if (!(await ready)) {
    showMessage("The checker could not start. Reload the page.");
    return;
  }
  show(validate(bytes));
}

checkButton.addEventListener("click", () => {
  checkBytes(new TextEncoder().encode(input.value));
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;
  if (file.size > MAX_BYTES) {
    // Refused before reading, so the contents are never loaded (FR-6).
    show({ kind: "too_large" });
    return;
  }
  let bytes;
  try {
    bytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    showMessage("Could not read the file. Pick another file.");
    return;
  }
  await checkBytes(bytes);
});
