import {
  type CSSProperties,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { RecipeRequest } from "../../types";
import { prefersReducedMotion, reducedMotionQuery } from "../../utils/motion";
import {
  LAST_STEP,
  OPENING_MS,
  playStory,
  type StoryControls,
} from "../../utils/storyControls";
import StoryFrame from "./StoryFrame";

interface StoryProps {
  onRecipe: (request: RecipeRequest) => void;
  onMix: (eggCounts: number[]) => void;
}

// Steps are 0 (nest), 1 (bowl) and 2 (pan). `progress` is the same journey
// from 0 to 1, including everything between two steps. Every visit starts at
// the nest.
export default function Story({ onRecipe, onMix }: StoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const controlsRef = useRef<StoryControls | null>(null);
  const [progress, setProgress] = useState(0);
  // True when the egg came back to the nest, so the hen doesn't lay it again.
  const [isEggLaid, setIsEggLaid] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);

  useEffect(() => {
    const media = matchMedia(reducedMotionQuery);
    const handleChange = () => setReducedMotion(media.matches);
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useLayoutEffect(() => {
    // The setting can change halfway, so continue from the nearest step.
    const step = Math.round(progress * LAST_STEP);
    setProgress(step / LAST_STEP);
    if (reducedMotion || !sectionRef.current) return;
    const stopListening = playStory(
      sectionRef.current,
      step,
      (nextProgress, nextIsEggLaid) => {
        setProgress(nextProgress);
        setIsEggLaid(nextIsEggLaid);
      },
      window,
      controlsRef,
    );
    return () => {
      controlsRef.current = null;
      stopListening();
    };
  }, [reducedMotion]);

  function goTo(step: number) {
    if (controlsRef.current) return controlsRef.current.goTo(step);
    setProgress(step / LAST_STEP);
    window.scrollTo(0, 0);
  }

  return (
    <section
      ref={sectionRef}
      className="journey"
      aria-label="From nest to breakfast"
      style={
        {
          "--steps": reducedMotion ? 0 : LAST_STEP,
          "--opening": (isEggLaid ? 0 : OPENING_MS) + "ms",
        } as CSSProperties
      }
    >
      <StoryFrame
        progress={progress}
        goTo={goTo}
        stopAnimation={() => controlsRef.current?.stop()}
        onRecipe={onRecipe}
        onMix={onMix}
      />
    </section>
  );
}
