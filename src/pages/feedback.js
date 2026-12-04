// Press feedback (specs 007 and 008): the busy mark while an action runs, the current-action mark
// after it, the result heading that names the action, the snackbar that repeats the result's first
// line, and the ripple on a pointer press. Only button names and the page's own result message are
// written; input text is never logged or stored.

const SNACKBAR_MS = 4000; // spec 008 FR-8: shown for 3.5 to 4.5 seconds

const heading = document.getElementById("result-heading");
const result = document.getElementById("result");
const snackbar = document.getElementById("snackbar");
const actionButtons = document.querySelectorAll(".actions > button, .format-group > button");
const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let snackbarTimer = null;

/** Resolves after the browser has painted, so a mark set before it is on screen (spec 007 FR-7). */
function afterPaint() {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

/**
 * Runs one action for `button`: busy mark first, then the work, then the button becomes the current
 * action, the heading names it and the snackbar repeats the result. The busy mark is cleared even if
 * the work fails.
 */
export async function runAction(button, work) {
  button.setAttribute("aria-busy", "true");
  button.classList.add("is-busy");
  try {
    await afterPaint();
    await work();
  } finally {
    button.removeAttribute("aria-busy");
    button.classList.remove("is-busy");
    markCurrent(button);
    showSnackbar(result.firstElementChild?.textContent ?? "");
  }
}

function markCurrent(button) {
  for (const other of actionButtons) {
    other.removeAttribute("aria-current");
    other.classList.remove("is-current");
  }
  if (button) {
    button.setAttribute("aria-current", "true");
    button.classList.add("is-current");
    heading.textContent = `Result · ${button.textContent.trim()}`;
  } else {
    heading.textContent = "Result";
  }
}

/** Opening a file starts over: no current action and the plain heading (spec 007 FR-6, FR-9). */
export function resetCurrent() {
  markCurrent(null);
}

/** Shows `text` for a few seconds; an empty text (a drawn tree) shows nothing (spec 008 FR-8). */
function showSnackbar(text) {
  clearTimeout(snackbarTimer);
  snackbar.classList.remove("is-shown");
  if (!text) return;
  snackbar.textContent = text;
  void snackbar.offsetWidth; // restarts the slide when one snackbar replaces another
  snackbar.classList.add("is-shown");
  snackbarTimer = setTimeout(() => snackbar.classList.remove("is-shown"), SNACKBAR_MS);
}

/** A ripple from the press point on every button, segment and the file button (spec 008 FR-7). */
document.addEventListener("pointerdown", (event) => {
  if (lessMotion.matches) return;
  const target = event.target.closest("button, .segmented span, .file-label");
  if (!target) return;
  const box = target.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.setAttribute("aria-hidden", "true");
  ripple.style.left = `${event.clientX - box.left}px`;
  ripple.style.top = `${event.clientY - box.top}px`;
  ripple.addEventListener("animationend", () => ripple.remove());
  target.append(ripple);
});
