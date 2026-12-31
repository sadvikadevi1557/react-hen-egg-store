// Moves the egg story with the wheel, touch, mouse or keyboard.
//
// The rules:
// - The story has three steps: 0 nest, 1 bowl and 2 pan.
// - One gesture plays one full step, forward or back. The same gesture again is
//   ignored while it plays. The opposite gesture turns the egg around.
// - After the last step the page scrolls normally again.
// - Reaching the very top always starts the story again.

export const LAST_STEP = 2;
const FORWARD_MS = [2250, 5600]; // to the bowl, to the pan
const BACK_MS = 1500;
const WHEEL_PAUSE_MS = 180; // A longer pause means a new wheel gesture.
const MIN_DRAG = 6;
const MIN_SWIPE = 5;

export const OPENING_MS = 2500; // Time for the hen to lay the egg.

export interface StoryControls {
  goTo: (step: number) => void;
  stop: () => void;
}

// `section` is the tall story section and its first child stays in view while
// scrolling. `onProgress` gets a number from 0 to 1, and true when the egg came
// back to the nest and the hen should not lay a new one. Pass a ref as
// `controlsRef` to get { goTo, stop }. Tests replace `win` with a fake window.
// Returns a function that removes all listeners.
export function playStory(
  section: HTMLElement,
  firstStep: number,
  onProgress: (progress: number, isEggLaid: boolean) => void,
  win: Window = window,
  controlsRef?: { current: StoryControls | null },
) {
  const frame = section.firstElementChild as HTMLElement;
  let step = firstStep; // While playing, this is the step it plays towards.
  let progress = step / LAST_STEP;
  let direction = 1; // 1 forward, -1 back
  let frameId = 0; // 0 means that nothing is playing.
  let lastScrollY = win.scrollY;
  let lastWheelTime = -Infinity;
  let lastWheelDirection = 0;
  let dragStartY: number | null = null;
  let touchStartY: number | null = null;
  let isSwipeUsed = false;

  const now = () => win.performance.now();
  let readyTime = firstStep === 0 ? now() + OPENING_MS : 0;

  // How far the page scrolls before the story leaves the screen.
  const getStoryHeight = () =>
    Math.max(0, section.offsetHeight - frame.offsetHeight);
  // Where the page should be scrolled to when `step` is done.
  const getStepPosition = () => (getStoryHeight() * step) / LAST_STEP;
  const isDialogOpen = () => win.document.querySelector("dialog[open]");
  const isStoryActive = () =>
    win.scrollY <= getStoryHeight() + 1 && !isDialogOpen();

  function showProgress(nextProgress: number, isEggLaid = false) {
    progress = nextProgress;
    onProgress(progress, isEggLaid);
  }

  function finishStep() {
    win.cancelAnimationFrame(frameId);
    frameId = 0;
    showProgress(step / LAST_STEP, direction < 0);
    lastScrollY = win.scrollY;
  }

  // Shows a step without playing the way to it.
  function jumpTo(nextStep: number) {
    win.cancelAnimationFrame(frameId);
    frameId = 0;
    step = nextStep;
    direction = 1;
    readyTime = step === 0 ? now() + OPENING_MS : 0;
    lastWheelTime = -Infinity;
    dragStartY = touchStartY = null;
    showProgress(step / LAST_STEP);
  }

  // Can a gesture in this direction still move the story?
  function canMove(nextDirection: number) {
    if (!isStoryActive()) return false;
    if (frameId && nextDirection === direction) return false;
    const nextStep = step + nextDirection;
    return nextStep >= 0 && nextStep <= LAST_STEP;
  }

  function move(nextDirection: number) {
    if (!canMove(nextDirection)) return;
    win.cancelAnimationFrame(frameId);
    direction = nextDirection;
    step += direction;

    // An early gesture waits until the egg is in the nest.
    const startTime = Math.max(now(), readyTime);
    const fromY = win.scrollY;
    const toY =
      direction > 0
        ? Math.max(fromY, getStepPosition())
        : Math.min(fromY, getStepPosition());
    const fromProgress = progress;
    const distance = step / LAST_STEP - fromProgress;
    const stepMs = direction > 0 ? FORWARD_MS[step - 1] : BACK_MS;
    // After turning around, only a part of the step is left.
    const duration = stepMs * Math.abs(distance) * LAST_STEP;
    // Turned around before the egg left the nest. The hen is still laying it.
    if (distance === 0) {
      frameId = 0;
      return;
    }

    function animate(time: number) {
      if (!isStoryActive()) return finishStep();
      if (time <= startTime) {
        frameId = win.requestAnimationFrame(animate);
        return;
      }
      const t = Math.min(1, (time - startTime) / duration);
      const eased = t * t * (3 - 2 * t);
      win.scrollTo(0, fromY + (toY - fromY) * eased);
      lastScrollY = win.scrollY;
      if (t === 1) return finishStep();
      showProgress(fromProgress + distance * t);
      frameId = win.requestAnimationFrame(animate);
    }
    frameId = win.requestAnimationFrame(animate);
  }

  function handleWheel(e: WheelEvent) {
    const isSideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (e.ctrlKey || !e.deltaY || isSideways) return;

    // One wheel gesture sends many events. Only the first one counts.
    const time = now();
    const wheelDirection = Math.sign(e.deltaY);
    const isSameGesture =
      wheelDirection === lastWheelDirection &&
      time - lastWheelTime < WHEEL_PAUSE_MS;
    lastWheelTime = time;
    lastWheelDirection = wheelDirection;

    if (!isStoryActive()) return;
    // At either end of the story, the page scrolls normally.
    const isPlaying = frameId !== 0;
    if (!isPlaying && !isSameGesture && !canMove(wheelDirection)) return;
    e.preventDefault();
    if (!isSameGesture) move(wheelDirection);
  }

  function handlePointerDown(e: PointerEvent) {
    const target = e.target as Element;
    const canDrag =
      e.pointerType === "mouse" &&
      e.button === 0 &&
      section.contains(target) &&
      !target.closest("a, button") &&
      isStoryActive();
    dragStartY = canDrag ? e.clientY : null;
  }
  function handlePointerMove(e: PointerEvent) {
    const isLeftButtonDown = e.buttons & 1;
    if (dragStartY === null || !isLeftButtonDown) return;
    if (e.clientY - dragStartY >= MIN_DRAG) {
      dragStartY = null;
      move(1);
    }
  }

  function handleTouchStart(e: TouchEvent) {
    isSwipeUsed = false;
    const canSwipe = e.touches.length === 1 && isStoryActive();
    touchStartY = canSwipe ? e.touches[0].clientY : null;
  }
  function handleTouchMove(e: TouchEvent) {
    if (touchStartY === null || e.touches.length !== 1 || !isStoryActive())
      return;
    if (isSwipeUsed) return e.preventDefault();
    const distance = touchStartY - e.touches[0].clientY;
    const swipeDirection = Math.sign(distance);
    if (!distance || (!frameId && !canMove(swipeDirection))) return;
    e.preventDefault();
    if (Math.abs(distance) >= MIN_SWIPE) {
      isSwipeUsed = true;
      move(swipeDirection);
    }
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (frameId && e.key === "Home") finishStep();
    const hasModifier = e.ctrlKey || e.altKey || e.metaKey || e.shiftKey;
    const isControl = (e.target as Element).closest(
      "button,summary,input,textarea,select,[contenteditable]",
    );
    const isForwardKey = ["ArrowDown", "PageDown", " "].includes(e.key);
    const isBackKey = ["ArrowUp", "PageUp"].includes(e.key);
    if (hasModifier || isControl || e.defaultPrevented) return;
    if (!isForwardKey && !isBackKey) return;
    const keyDirection = isForwardKey ? 1 : -1;
    const isPlaying = frameId !== 0 && isStoryActive();
    if (!isPlaying && !canMove(keyDirection)) return;
    e.preventDefault();
    if (!e.repeat) move(keyDirection);
  }

  // Dragging the scrollbar and some assistive tools only send scroll events.
  function handleScroll() {
    const y = win.scrollY;
    const scrolled = y - lastScrollY;
    lastScrollY = y;
    if (frameId) {
      const isAgainstStory = scrolled * direction < -1;
      if (!isStoryActive() || isAgainstStory) finishStep();
      return;
    }
    if (step > 0 && y <= 0 && scrolled < 0 && !isDialogOpen()) return jumpTo(0);
    if (scrolled > 0 && y > getStepPosition() + 1) move(1);
  }

  // Keep the current step in place when the window changes size.
  let lastStoryHeight = getStoryHeight();
  function handleResize() {
    const storyHeight = getStoryHeight();
    if (win.scrollY <= lastStoryHeight + 1 && storyHeight !== lastStoryHeight) {
      if (frameId) finishStep();
      win.scrollTo(0, getStepPosition());
      lastScrollY = win.scrollY;
    }
    lastStoryHeight = storyHeight;
  }

  if (controlsRef)
    controlsRef.current = {
      goTo(nextStep: number) {
        const isNextStep = !frameId && nextStep === step + 1 && canMove(1);
        const isPan = nextStep === LAST_STEP;
        // The egg is already on its way to the pan.
        if (isPan && frameId && step === LAST_STEP) return;
        // Play the way to the next step, but jump to any other one. The pan
        // always plays from the bowl, so nobody misses the egg cracking.
        if (!isNextStep) {
          jumpTo(isPan ? nextStep - 1 : nextStep);
          win.scrollTo(0, getStepPosition());
          lastScrollY = win.scrollY;
        }
        if (isNextStep || isPan) {
          readyTime = 0;
          move(1);
        }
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
    win.addEventListener(name, listener as EventListener, {
      // The other listeners must be able to call preventDefault.
      passive: name === "scroll" || name === "touchstart",
    });
  return () => {
    win.cancelAnimationFrame(frameId);
    for (const [name, listener] of Object.entries(listeners))
      win.removeEventListener(name, listener as EventListener);
  };
}
