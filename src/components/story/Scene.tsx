import { memo } from "react";
import { SHELL } from "../../data/products";
import { FALLING_EGG } from "../../data/story";
import type { ShellKind } from "../../types";
import { getSceneLayout } from "../../utils/storyLayout";
import Egg from "../common/Egg";
import { BowlBack, BowlFront, HIGHLIGHT_LIFT } from "./Bowl";
import Landscape from "./Farm";
import { RawEgg } from "./FryingEgg";
import Pan from "./Pan";
import SceneDefs from "./SceneDefs";

const Farm = memo(Landscape);

function EggGlints() {
  return (
    <g className="egg-glints" fill="#ffd248" stroke="#a4590c" strokeWidth="2">
      <path d="M-68 -47 Q-65 -28 -52 -27 Q-65 -24 -68 -7 Q-71 -24 -84 -27 Q-71 -28 -68 -47Z" />
      <path d="M48 -79 Q51 -61 65 -59 Q51 -57 48 -39 Q45 -57 31 -59 Q45 -61 48 -79Z" />
      <path d="M68 -16 L72 -5 82 -1 72 3 68 15 64 3 54 -1 64 -5Z" />
    </g>
  );
}

interface SceneProps {
  progress: number;
  kinds: ShellKind[]; // One shell for each egg in the bowl.
  dish: string; // The id of the dish.
  highlighted: number | null; // Position of the egg under the mouse.
}

// Draws the whole story for a progress from 0 (nest) to 1 (pan).
export default function Scene({
  progress,
  kinds,
  dish,
  highlighted,
}: SceneProps) {
  const layout = getSceneLayout(progress);
  const { crack, spread } = layout;
  const isOpening = progress === 0;
  // The laid egg starts brown and takes its chosen color once it is in the bowl.
  const eggDrawing = (
    <Egg
      marked
      kind={progress < 0.5 ? SHELL.brown : kinds[FALLING_EGG]}
      y={highlighted === FALLING_EGG ? HIGHLIGHT_LIFT : 0}
    />
  );
  const wholeEgg = (
    <g transform={`rotate(${layout.spin})`}>
      {eggDrawing}
      {layout.isCracked && (
        <path
          d="M0-50L-9-18 7-8-6 8 8 21"
          stroke="#673e23"
          strokeWidth="3"
          fill="none"
        />
      )}
    </g>
  );
  const openEgg = (
    <>
      {/* Once it lands, the pan draws the egg. */}
      {spread === 0 && (
        <g transform={`translate(0 ${layout.drop})`} opacity={crack}>
          <RawEgg />
        </g>
      )}
      {[1, -1].map((side) => (
        <g
          key={side}
          opacity={layout.shell}
          transform={`translate(${-side * crack * 95} ${-crack * 30}) rotate(${side * crack * 68})`}
        >
          <g clipPath={`url(#half${side})`}>{eggDrawing}</g>
        </g>
      ))}
    </>
  );
  const egg = (
    <g transform={`translate(${layout.x} ${layout.y})`}>
      {isOpening && <EggGlints />}
      <g className={isOpening ? "lay" : ""}>{crack ? openEgg : wholeEgg}</g>
    </g>
  );
  return (
    <svg
      className={isOpening ? "scene opening" : "scene"}
      viewBox="0 0 680 550"
      aria-hidden="true"
    >
      <SceneDefs />
      <g clipPath="url(#bounds)">
        <g transform={`translate(0 ${layout.farm})`}>
          <Farm lift={layout.lift} />
        </g>
        <g transform={`translate(0 ${layout.bowl})`}>
          <BowlBack kinds={kinds} highlighted={highlighted} />
        </g>
        <g transform={`translate(0 ${layout.pan})`}>
          <Pan
            spread={spread}
            cook={layout.cook}
            fold={layout.fold}
            serve={layout.serve}
            dish={dish}
          />
        </g>
        {!layout.isAboveBowl && egg}
        <g transform={`translate(0 ${layout.bowl})`}>
          <BowlFront />
          <g key={kinds.join("")} className="shine" fill="#fff">
            <path d="M119 146l6 21 19 6-19 5-6 22-5-22-19-5 19-6zM520 105l5 20 18 4-18 6-5 20-6-20-18-6 18-4z" />
          </g>
        </g>
        {layout.isAboveBowl && egg}
      </g>
    </svg>
  );
}
