// Moves the egg story forward with the wheel, touch, mouse or keyboard.
//
// The rules:
// - The story has three steps: 0 nest, 1 bowl and 2 pan.
// - One gesture plays one full step. More gestures are ignored while it plays.
// - After the last step the page scrolls normally again.
// - Scrolling up never rewinds the story. Only reaching the very top after the
//   last step starts it again.

const STORAGE_KEY = "yolkfolk.story.step.v1";
const LAST_STEP = 2;
const STEP_MS = 2250;
const WHEEL_PAUSE_MS = 180; // A longer pause means a new wheel gesture.
const MIN_DRAG = 6;
const MIN_SWIPE = 5;

export const OPENING_MS = 2500; // Time for the hen to lay the egg.

export function loadStep() {
  try {
    const step = Number(localStorage.getItem(STORAGE_KEY));
    return step === 1 || step === 2 ? step : 0;
  } catch {
    return 0;
  }
}

export function saveStep(step, storage = () => localStorage) {
  try {
    storage().setItem(STORAGE_KEY, String(step));
  } catch {
    /* The step is only remembered for this visit. */
  }
}

// `section` is the tall story section and its first child stays in view while
// scrolling. `onProgress` gets a number from 0 to 1. Pass a ref as
// `controlsRef` to get { advance, stop }. Tests replace `win` with a fake
// window. Returns a function that removes all listeners.
export function playStory(
  section,
  firstStep,
  onProgress,
  win = window,
  controlsRef,
) {
  let step = firstStep;
  let frameId = 0; // 0 means that nothing is playing.
  let lastScrollY = win.scrollY;
  let lastWheelTime = -Infinity;
  let dragStartY = null;
  let touchStartY = null;
  let isSwipeUsed = false;

  const now = () => win.performance.now();
  let readyTime = firstStep === 0 ? now() + OPENING_MS : 0;

  // How far the page scrolls before the story leaves the screen.
  const getStoryHeight = () =>
    Math.max(0, section.offsetHeight - section.firstElementChild.offsetHeight);
  // Where the page should be scrolled to when `step` is done.
  const getStepPosition = () =>
    (getStoryHeight() * (step - firstStep)) / (LAST_STEP - firstStep);
  const isStoryActive = () =>
    win.scrollY <= getStoryHeight() + 1 &&
    !win.document.querySelector("dialog[open]");
  const isFinished = () => step === LAST_STEP && !frameId;

  const save = () => saveStep(step, () => win.localStorage);

  function finishStep() {
    win.cancelAnimationFrame(frameId);
    frameId = 0;
    onProgress(step / LAST_STEP);
    lastScrollY = win.scrollY;
  }

  function restart() {
    win.cancelAnimationFrame(frameId);
    frameId = 0;
    step = firstStep = 0;
    readyTime = now() + OPENING_MS;
    lastWheelTime = -Infinity;
    dragStartY = touchStartY = null;
    save();
    onProgress(0);
  }

  function advance() {
    if (frameId || step >= LAST_STEP || !isStoryActive()) return;
    // An early gesture waits until the egg is in the nest.
    const startTime = Math.max(now(), readyTime);
    const fromY = win.scrollY;
    step++;
    const toY = Math.max(fromY, getStepPosition());
    // Saved now, so a refresh during the animation continues at its end.
    save();

    function animate(time) {
      if (!isStoryActive()) return finishStep();
      if (time <= startTime) {
        frameId = win.requestAnimationFrame(animate);
        return;
      }
      const t = Math.min(1, Math.max(0, (time - startTime) / STEP_MS));
      const eased = t * t * (3 - 2 * t);
      win.scrollTo(0, fromY + (toY - fromY) * eased);
      lastScrollY = win.scrollY;
      onProgress((step - 1 + t) / LAST_STEP);
      if (t < 1) frameId = win.requestAnimationFrame(animate);
      else finishStep();
    }
    frameId = win.requestAnimationFrame(animate);
  }

  function handleWheel(e) {
    const isDown = e.deltaY > 0;
    if (e.deltaY < 0 && frameId) finishStep();
    const isSideways = Math.abs(e.deltaX) > e.deltaY;
    if (e.ctrlKey || !isDown || isSideways || !isStoryActive()) return;

    // One wheel gesture sends many events. Only the first one counts.
    const time = now();
    const isSameGesture = time - lastWheelTime < WHEEL_PAUSE_MS;
    lastWheelTime = time;
    if (isFinished() && !isSameGesture) return;
    e.preventDefault();
    if (!isSameGesture) advance();
  }

  function handlePointerDown(e) {
    const canDrag =
      e.pointerType === "mouse" &&
      e.button === 0 &&
      section.contains(e.target) &&
      !e.target.closest("a, button") &&
      isStoryActive();
    dragStartY = canDrag ? e.clientY : null;
  }
  function handlePointerMove(e) {
    const isLeftButtonDown = e.buttons & 1;
    if (dragStartY === null || !isLeftButtonDown) return;
    if (e.clientY - dragStartY >= MIN_DRAG) {
      dragStartY = null;
      advance();
    }
  }

  function handleTouchStart(e) {
    isSwipeUsed = false;
    const canSwipe = e.touches.length === 1 && isStoryActive();
    touchStartY = canSwipe ? e.touches[0].clientY : null;
  }
  function handleTouchMove(e) {
    if (touchStartY === null || e.touches.length !== 1 || !isStoryActive())
      return;
    if (isSwipeUsed) return e.preventDefault();
    if (isFinished()) return;
    const distance = touchStartY - e.touches[0].clientY;
    if (distance < -MIN_SWIPE && frameId) finishStep();
    if (distance <= 0) return;
    e.preventDefault();
    if (distance >= MIN_SWIPE) {
      isSwipeUsed = true;
      advance();
    }
  }

  function handleKeyDown(e) {
    if (frameId && ["Home", "ArrowUp", "PageUp"].includes(e.key)) finishStep();
    const hasModifier = e.ctrlKey || e.altKey || e.metaKey || e.shiftKey;
    const isControl = e.target.closest(
      "button,summary,input,textarea,select,[contenteditable]",
    );
    const isForwardKey = ["ArrowDown", "PageDown", " "].includes(e.key);
    if (
      hasModifier ||
      isControl ||
      !isForwardKey ||
      e.defaultPrevented ||
      !isStoryActive() ||
      isFinished()
    )
      return;
    e.preventDefault();
    if (!e.repeat) advance();
  }

  // Dragging the scrollbar and some assistive tools only send scroll events.
  function handleScroll() {
    const y = win.scrollY;
    const previousY = lastScrollY;
    lastScrollY = y;
    if (step === LAST_STEP && y <= 0 && previousY > 0) return restart();
    if (frameId) {
      if (!isStoryActive() || y < previousY - 1) finishStep();
      return;
    }
    const isDown = y > previousY;
    if (
      isDown &&
      step < LAST_STEP &&
      isStoryActive() &&
      y > getStepPosition() + 1
    )
      advance();
  }

  // Keep the current step in place when the window changes size.
  let lastStoryHeight = getStoryHeight();
  function handleResize() {
    const storyHeight = getStoryHeight();
    if (
      win.scrollY <= lastStoryHeight + 1 &&
      storyHeight !== lastStoryHeight &&
      firstStep < LAST_STEP
    ) {
      if (frameId) finishStep();
      win.scrollTo(0, getStepPosition());
      lastScrollY = win.scrollY;
    }
    lastStoryHeight = storyHeight;
  }

  if (controlsRef)
    controlsRef.current = {
      // Returns false when the story is not on screen.
      advance() {
        if (!isStoryActive()) return false;
        readyTime = 0;
        advance();
        return true;
      },
      stop() {
        if (frameId) finishStep();
      },
    };

  const listeners = {
    resize: handleResize,
    pointerdown: handlePointerDown,
    pointermove: handlePointerMove,
    wheel: handleWheel,
    touchstart: handleTouchStart,
    touchmove: handleTouchMove,
    keydown: handleKeyDown,
    scroll: handleScroll,
  };
  for (const [name, listener] of Object.entries(listeners))
    win.addEventListener(name, listener, {
      // The other listeners must be able to call preventDefault.
      passive: name === "scroll" || name === "touchstart",
    });
  return () => {
    win.cancelAnimationFrame(frameId);
    for (const [name, listener] of Object.entries(listeners))
      win.removeEventListener(name, listener);
  };
}
