import { type RefObject, useLayoutEffect, useRef } from "react";
import type { ShellKind } from "../../types";
import { prefersReducedMotion } from "../../utils/motion";
import Egg from "../common/Egg";

const FRAME_COUNT = 25;

// Keyframes that throw the egg in a curve from the hen to the basket, where it
// bounces once.
function getFlightPath(bird: Element, egg: Element): Keyframe[] {
  const from = bird.getBoundingClientRect();
  const to = egg.getBoundingClientRect();
  const startX = from.left + from.width / 2 - to.left - to.width / 2;
  const startY = from.top + from.height * 0.72 - to.top - to.height / 2;
  const curveHeight = Math.min(135, from.height * 1.25);
  const curve = Array.from({ length: FRAME_COUNT }, (_, i) => {
    const time = i / (FRAME_COUNT - 1);
    const arc = 4 * time * (1 - time); // 0 at both ends and 1 in the middle
    const x = startX * (1 - time);
    const y = startY * (1 - time) - curveHeight * arc;
    return {
      offset: time * 0.84,
      transform: `translate(${x}px, ${y}px) rotate(${arc * 26}deg) scale(${1 + arc * 0.55})`,
    };
  });
  return [
    ...curve,
    { offset: 0.91, transform: "translateY(-6px) rotate(-5deg) scale(1.05)" },
    { transform: "none" },
  ];
}

interface BasketSlotProps {
  kind: ShellKind;
  isFilled: boolean;
  birdsRef: RefObject<(HTMLElement | null)[]>;
}

export default function BasketSlot({
  kind,
  isFilled,
  birdsRef,
}: BasketSlotProps) {
  const eggRef = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const egg = eggRef.current;
    const bird = birdsRef.current[kind];
    if (!isFilled || !bird || !egg?.animate || prefersReducedMotion()) return;

    // Animate the basket egg itself so it lands exactly in its slot at any width.
    const flight = egg.animate(getFlightPath(bird, egg), {
      duration: 500,
      easing: "ease-in-out",
    });
    return () => flight.cancel();
  }, [isFilled, kind, birdsRef]);

  return (
    <svg ref={eggRef} viewBox="-55 -62 110 124" aria-hidden="true">
      {isFilled ? (
        <Egg kind={kind} />
      ) : (
        <ellipse
          rx="39"
          ry="51"
          stroke="#8a997a"
          strokeDasharray="9 5"
          strokeWidth="4"
          fill="none"
        />
      )}
    </svg>
  );
}
