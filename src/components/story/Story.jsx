import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { prefersReducedMotion, reducedMotionQuery } from "../../utils/motion";
import {
  loadStep,
  OPENING_MS,
  playStory,
  saveStep,
} from "../../utils/storyControls";
import StoryFrame from "./StoryFrame";

const LAST_STEP = 2;

// Steps are 0 (nest), 1 (bowl) and 2 (pan). `progress` is the same journey
// from 0 to 1, including everything between two steps.
export default function Story({ onRecipe, onMix }) {
  const sectionRef = useRef(null);
  const controlsRef = useRef(null);
  // An object, so setting the same step again still restarts the story.
  const [start, setStart] = useState(() => ({ step: loadStep() }));
  const [progress, setProgress] = useState(start.step / LAST_STEP);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);

  const stopAnimation = () => controlsRef.current?.stop();

  useEffect(() => {
    const media = matchMedia(reducedMotionQuery);
    function handleChange() {
      stopAnimation();
      setReducedMotion(media.matches);
      setStart({ step: loadStep() });
    }
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useLayoutEffect(() => {
    setProgress(start.step / LAST_STEP);
    if (reducedMotion) return;
    function handleProgress(nextProgress) {
      // Back at the nest, the section needs its full scroll height again.
      if (nextProgress === 0 && start.step !== 0) setStart({ step: 0 });
      setProgress(nextProgress);
    }
    const stopListening = playStory(
      sectionRef.current,
      start.step,
      handleProgress,
      window,
      controlsRef,
    );
    return () => {
      controlsRef.current = null;
      stopListening();
    };
  }, [reducedMotion, start]);

  function goTo(step) {
    // Animate to the next step, but jump to any other one.
    const isNextStep = progress === (step - 1) / LAST_STEP;
    if (!reducedMotion && isNextStep && controlsRef.current?.advance()) return;
    stopAnimation();
    saveStep(step);
    setStart({ step });
    window.scrollTo(0, 0);
  }

  return (
    <section
      ref={sectionRef}
      className="journey"
      aria-label="From nest to breakfast"
      style={{
        "--steps": reducedMotion ? 0 : LAST_STEP - start.step,
        "--opening": OPENING_MS + "ms",
      }}
    >
      <StoryFrame
        progress={progress}
        goTo={goTo}
        stopAnimation={stopAnimation}
        onRecipe={onRecipe}
        onMix={onMix}
      />
    </section>
  );
}
