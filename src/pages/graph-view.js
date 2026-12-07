// The graph's viewport (spec 009 FR-9, FR-10): drag to pan, Zoom in / Zoom out / Fit buttons, Ctrl+wheel
// zoom around the pointer, arrow and +/− keys, and moving a focused control into view. Only the
// "world" element is moved, with one CSS transform; nothing here reads the input.

const MIN_SCALE = 0.25;
const MAX_SCALE = 2;
const STEP = 1.25;
const PAN_STEP = 40; // px per arrow key press
const MARGIN = 24; // px kept between the picture and the viewport edge

/**
 * Puts the zoom buttons and `world` into `viewport` and returns the controls `graph.js` needs:
 * `setBounds(width, height)` after each layout, `home()` for the first picture, and
 * `keepPlace(box, oldTop)` so a box stays put on screen when the layout around it changes.
 */
export function createViewport(viewport, world) {
  const state = { x: MARGIN, y: MARGIN, scale: 1, width: 0, height: 0, drag: null };
  const controls = zoomButtons(
    (factor) => zoomAtCentre(factor),
    () => fit(),
  );
  const apply = () => {
    world.style.transform = `translate(${state.x}px, ${state.y}px) scale(${state.scale})`;
    controls.level.textContent = `${Math.round(state.scale * 100)}%`;
  };
  const zoomAt = (factor, px, py) => {
    const scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, state.scale * factor));
    state.x = px - (px - state.x) * (scale / state.scale);
    state.y = py - (py - state.y) * (scale / state.scale);
    state.scale = scale;
    apply();
  };
  const zoomAtCentre = (factor) =>
    zoomAt(factor, viewport.clientWidth / 2, viewport.clientHeight / 2);
  const fit = () => {
    const room = (size) => Math.max(size - 2 * MARGIN, 1);
    const scale = Math.min(
      room(viewport.clientWidth) / Math.max(state.width, 1),
      room(viewport.clientHeight) / Math.max(state.height, 1),
      1,
    );
    state.scale = Math.max(MIN_SCALE, scale);
    state.x = (viewport.clientWidth - state.width * state.scale) / 2;
    state.y = (viewport.clientHeight - state.height * state.scale) / 2;
    apply();
  };

  viewport.replaceChildren(controls.group, world);
  apply();
  listenForDrag(viewport, state, apply);
  viewport.addEventListener(
    "wheel",
    (event) => {
      if (!event.ctrlKey) return;
      event.preventDefault(); // the page itself must not zoom
      const box = viewport.getBoundingClientRect();
      zoomAt(event.deltaY < 0 ? STEP : 1 / STEP, event.clientX - box.left, event.clientY - box.top);
    },
    { passive: false },
  );
  viewport.addEventListener("keydown", (event) => {
    if (event.target !== viewport) return;
    const moves = {
      ArrowLeft: [PAN_STEP, 0],
      ArrowRight: [-PAN_STEP, 0],
      ArrowUp: [0, PAN_STEP],
      ArrowDown: [0, -PAN_STEP],
    };
    if (moves[event.key]) {
      state.x += moves[event.key][0];
      state.y += moves[event.key][1];
      apply();
    } else if (event.key === "+" || event.key === "=") {
      zoomAtCentre(STEP);
    } else if (event.key === "-" || event.key === "−") {
      zoomAtCentre(1 / STEP);
    } else {
      return;
    }
    event.preventDefault();
  });
  viewport.addEventListener("focusin", (event) => {
    if (world.contains(event.target)) reveal(viewport, event.target, state, apply);
  });

  return {
    setBounds(width, height) {
      state.width = width;
      state.height = height;
    },
    home() {
      state.scale = 1;
      state.x = MARGIN;
      state.y = MARGIN;
      apply();
    },
    keepPlace(box, oldTop) {
      state.y -= (box.offsetTop - oldTop) * state.scale;
      apply();
    },
  };
}

/** One small group in the corner: Zoom out, the zoom level, Zoom in, Fit (spec 013 FR-8). */
function zoomButtons(zoomAtCentre, fit) {
  const group = document.createElement("div");
  group.className = "graph-controls";
  const button = (text, name, run) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.setAttribute("aria-label", name);
    b.addEventListener("click", run);
    return b;
  };
  const level = document.createElement("span");
  level.className = "graph-zoom-level";
  level.setAttribute("aria-label", "Zoom level");
  group.append(
    button("−", "Zoom out", () => zoomAtCentre(1 / STEP)),
    level,
    button("+", "Zoom in", () => zoomAtCentre(STEP)),
    button("Fit", "Fit", fit),
  );
  return { group, level };
}

/** Dragging the background (not a box or a button) moves the picture; a finger works the same way. */
function listenForDrag(viewport, state, apply) {
  viewport.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest(".graph-box, .graph-controls")) return;
    state.drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY };
    state.drag.x = state.x;
    state.drag.y = state.y;
    viewport.setPointerCapture(event.pointerId);
    viewport.classList.add("is-dragging");
  });
  viewport.addEventListener("pointermove", (event) => {
    if (state.drag?.id !== event.pointerId) return;
    state.x = state.drag.x + event.clientX - state.drag.startX;
    state.y = state.drag.y + event.clientY - state.drag.startY;
    apply();
  });
  const stop = () => {
    state.drag = null;
    viewport.classList.remove("is-dragging");
  };
  viewport.addEventListener("pointerup", stop);
  viewport.addEventListener("pointercancel", stop);
}

/** Moves the picture just enough that `element` sits inside the viewport (FR-10). */
function reveal(viewport, element, state, apply) {
  const view = viewport.getBoundingClientRect();
  const box = element.getBoundingClientRect();
  const shift = (start, end, viewStart, viewEnd) => {
    if (start < viewStart + MARGIN) return viewStart + MARGIN - start;
    if (end > viewEnd - MARGIN) return viewEnd - MARGIN - end;
    return 0;
  };
  state.x += shift(box.left, box.right, view.left, view.right);
  state.y += shift(box.top, box.bottom, view.top, view.bottom);
  apply();
}
