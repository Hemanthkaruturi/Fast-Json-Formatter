// Full screen for the Input and Result panels (spec 011 FR-1 to FR-7). A panel's button pins the toolbar
// to the top of the window and lets the panel cover the rest; the same button or Esc puts it back. Only
// the panel's box changes, never its content, so text, cursor, scroll, tree and graph stay as they were.
// The change grows from the panel's own place in 250 ms, or at once when less motion is asked for.
// While full, the panel's heading row hides and its Tree / Graph switch and exit button sit in the bar
// (spec 013 FR-7); they are moved, not copied, so their listeners and state go with them.

const DURATION_MS = 250; // FR-4
const EASING = "cubic-bezier(0.2, 0, 0, 1)"; // Material's standard easing, as the page's other motion
const NAMES = { open: "Exit full screen", closed: "Full screen" };

const toolbar = document.querySelector(".toolbar");
const barSlot = document.getElementById("bar-panel-tools");
const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let current = null; // { panel, button, moved } while a panel is full screen

/** Moves the heading's switch (if any) and `button` into the bar; returns how to put them back. */
function moveToBar(panel, button) {
  const parts = [panel.querySelector(".panel-head .view-switch"), button].filter(Boolean);
  const places = parts.map((part) => ({
    part,
    parent: part.parentElement,
    next: part.nextSibling,
  }));
  barSlot.append(...parts);
  return places;
}

function moveBack(places) {
  for (const { part, parent, next } of places) parent.insertBefore(part, next);
}

/** Plays the panel's move from box `from` to where it now is, as one transform (first, last, invert). */
function animateFrom(panel, from, onEnd) {
  for (const running of panel.getAnimations()) running.cancel();
  if (lessMotion.matches) {
    onEnd();
    return;
  }
  const to = panel.getBoundingClientRect();
  const start = `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${
    from.width / to.width
  }, ${from.height / to.height})`;
  const animation = panel.animate(
    [
      { transformOrigin: "top left", transform: start },
      { transformOrigin: "top left", transform: "none" },
    ],
    { duration: DURATION_MS, easing: EASING },
  );
  animation.addEventListener("finish", onEnd);
}

/** Keeps the full-screen panel just below the pinned toolbar, whose height changes as it wraps. */
function placeBelowToolbar() {
  document.body.style.setProperty(
    "--toolbar-bottom",
    `${toolbar.getBoundingClientRect().bottom}px`,
  );
}

function label(button, name) {
  button.setAttribute("aria-label", name);
  button.title = name;
}

function open(panel, button) {
  const from = panel.getBoundingClientRect();
  // A reopen during the shrink back cancels that animation, whose finish would have removed this.
  panel.classList.remove("is-leaving");
  document.body.classList.add("is-full");
  panel.classList.add("is-full");
  const moved = moveToBar(panel, button);
  placeBelowToolbar();
  label(button, NAMES.open);
  current = { panel, button, moved };
  button.focus({ preventScroll: true });
  animateFrom(panel, from, () => {});
}

function close() {
  const { panel, button, moved } = current;
  current = null;
  const from = panel.getBoundingClientRect();
  document.body.classList.remove("is-full");
  panel.classList.remove("is-full");
  moveBack(moved);
  // Stays above the other panel while it shrinks back.
  panel.classList.add("is-leaving");
  label(button, NAMES.closed);
  button.focus({ preventScroll: true });
  animateFrom(panel, from, () => panel.classList.remove("is-leaving"));
}

/** Wires the full-screen button inside each of `panels`. */
export function setupFullScreen(panels) {
  for (const panel of panels) {
    const button = panel.querySelector(".full-screen-button");
    button.addEventListener("click", () => {
      if (current?.panel === panel) close();
      else if (current === null) open(panel, button);
    });
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && current !== null) close();
  });
  window.addEventListener("resize", () => {
    if (current !== null) placeBelowToolbar();
  });
}
