const key = "yolkfolk.story.step.v1";
export const openingMs = 2500;
const duration = 2250;
const quietTime = 180;

export function savedStep() {
  try {
    const step = Number(localStorage.getItem(key));
    return step === 1 || step === 2 ? step : 0;
  } catch {
    return 0;
  }
}

// One gesture owns a complete camera move. Scroll position never rewinds the egg.
export function playStory(el, initial, paint, win = window, controls) {
  let step = initial;
  let pointerY = null;
  let frame = 0;
  let lastWheel = -Infinity;
  let touchY = null;
  let consumed = false;
  let previous = win.scrollY;
  let destination = 0;
  const clock = () => win.performance.now();
  let readyAt = initial === 0 ? clock() + openingMs : 0;
  const range = () =>
    Math.max(0, el.offsetHeight - el.firstElementChild.offsetHeight);
  const inside = () =>
    win.scrollY <= range() + 1 && !win.document.querySelector("dialog[open]");

  function finish() {
    win.cancelAnimationFrame(frame);
    frame = 0;
    paint(step / 2);
    previous = win.scrollY;
  }

  function remember() {
    try {
      win.localStorage.setItem(key, String(step));
    } catch {}
  }

  // Only an actual return to the top resets a completed story. A refresh
  // at the last scene or a partial upward scroll keeps the omelette.
  function restart() {
    win.cancelAnimationFrame(frame);
    frame = 0;
    step = initial = 0;
    readyAt = clock() + openingMs;
    lastWheel = -Infinity;
    pointerY = touchY = null;
    remember();
    paint(0);
  }

  function advance() {
    if (frame || step >= 2 || !inside()) return;
    const start = Math.max(clock(), readyAt);
    const origin = win.scrollY;
    step++;
    destination = Math.max(
      origin,
      (range() * (step - initial)) / (2 - initial),
    );
    // Refresh during a transition resumes at its destination.
    remember();
    function animate(now) {
      if (!inside()) return finish();
      // Keep an early gesture queued until the egg has settled in the nest.
      if (now <= start) {
        frame = win.requestAnimationFrame(animate);
        return;
      }
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = t * t * (3 - 2 * t);
      win.scrollTo(0, origin + (destination - origin) * eased);
      previous = win.scrollY;
      paint((step - 1 + t) / 2);
      if (t < 1) frame = win.requestAnimationFrame(animate);
      else finish();
    }
    frame = win.requestAnimationFrame(animate);
  }

  function wheel(e) {
    if (e.deltaY < 0 && frame) finish();
    if (
      e.ctrlKey ||
      e.deltaY <= 0 ||
      Math.abs(e.deltaX) > e.deltaY ||
      !inside()
    )
      return;
    const now = clock();
    const tail = now - lastWheel < quietTime;
    lastWheel = now;
    if (!frame && step === 2 && !tail) return;
    e.preventDefault();
    if (!tail) advance();
  }

  function pointerdown(e) {
    pointerY =
      e.pointerType === "mouse" &&
      e.button === 0 &&
      el.contains(e.target) &&
      !e.target.closest("a, button") &&
      inside()
        ? e.clientY
        : null;
  }
  function pointermove(e) {
    if (pointerY === null || !(e.buttons & 1)) return;
    if (e.clientY - pointerY >= 6) {
      pointerY = null;
      advance();
    }
  }
  function startTouch(e) {
    consumed = false;
    touchY = e.touches.length === 1 && inside() ? e.touches[0].clientY : null;
  }
  function moveTouch(e) {
    if (touchY === null || e.touches.length !== 1 || !inside()) return;
    if (consumed) return e.preventDefault();
    if (step === 2 && !frame) return;
    const delta = touchY - e.touches[0].clientY;
    if (delta < -5 && frame) finish();
    if (delta <= 0) return;
    e.preventDefault();
    if (delta >= 5) {
      consumed = true;
      advance();
    }
  }
  function keyboard(e) {
    if (frame && ["Home", "ArrowUp", "PageUp"].includes(e.key)) finish();
    if (
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      e.shiftKey ||
      e.defaultPrevented ||
      e.target.closest("button,summary,input,textarea,select,[contenteditable]") ||
      !["ArrowDown", "PageDown", " "].includes(e.key) ||
      !inside()
    )
      return;
    if (step === 2 && !frame) return;
    e.preventDefault();
    if (!e.repeat) advance();
  }

  // Native scrollbar drags and assistive scrolling may have no wheel event.
  function scroll() {
    const y = win.scrollY;
    const winLastY = previous;
    const down = y > previous;
    previous = y;
    if (step === 2 && y <= 0 && winLastY > 0) return restart();
    if (frame) {
      if (!inside() || y < winLastY - 1) finish();
      return;
    }
    if (
      down &&
      step < 2 &&
      inside() &&
      y > (range() * (step - initial)) / (2 - initial) + 1
    )
      advance();
  }
  if (controls) controls.current = {
    advance: () => { if (!inside()) return false; readyAt = 0; advance(); return true; },
    stop: () => { if (frame) finish(); },
  };
  let previousRange = range();
  function resize() {
    const nextRange = range();
    if (win.scrollY <= previousRange + 1 && nextRange !== previousRange && initial < 2) {
      if (frame) finish();
      win.scrollTo(0, nextRange * (step - initial) / (2 - initial));
      previous = win.scrollY;
    }
    previousRange = nextRange;
  }
  const handlers = {
    resize,
    pointerdown,
    pointermove,
    wheel,
    touchstart: startTouch,
    touchmove: moveTouch,
    keydown: keyboard,
    scroll,
  };
  for (const [name, fn] of Object.entries(handlers))
    win.addEventListener(name, fn, {
      passive: name === "scroll" || name === "touchstart",
    });
  return () => {
    win.cancelAnimationFrame(frame);
    for (const [name, fn] of Object.entries(handlers))
      win.removeEventListener(name, fn);
  };
}
