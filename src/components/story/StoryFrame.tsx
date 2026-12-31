import { type PointerEvent, useEffect, useState } from "react";
import { DOZEN, shells } from "../../data/products";
import {
  BOWL,
  bowlEggs,
  colorMixes,
  dishes,
  NEST,
  PAN,
  scenes,
  storyShells,
} from "../../data/story";
import type { RecipeRequest, ShellKind } from "../../types";
import { getSceneLayout } from "../../utils/storyLayout";
import { toggleItem } from "../../utils/toggleItem";
import SectionHeading from "../common/SectionHeading";
import BowlLinks from "./BowlLinks";
import Scene from "./Scene";
import { Chapters, DishPicker, ShellPicker } from "./StoryControls";

const isSameMix = (a: ShellKind[], b: ShellKind[]) =>
  a.length === b.length && a.every((kind) => b.includes(kind));

// The hen leans towards the mouse. CSS reads the angle from --tilt.
function tiltTowardsMouse(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const art = event.currentTarget;
  const box = art.getBoundingClientRect();
  const position = (event.clientX - box.left) / box.width; // 0 left, 1 right
  art.style.setProperty("--tilt", (position - 0.5) * 10 + "deg");
}

interface StoryFrameProps {
  progress: number;
  goTo: (step: number) => void;
  stopAnimation: () => void;
  onRecipe: (request: RecipeRequest) => void;
  onMix: (eggCounts: number[]) => void;
}

export default function StoryFrame({
  progress,
  goTo,
  stopAnimation,
  onRecipe,
  onMix,
}: StoryFrameProps) {
  const [colors, setColors] = useState(storyShells);
  const [dish, setDish] = useState(dishes[0]);
  const [isGreeting, setIsGreeting] = useState(false);
  const [highlighted, setHighlighted] = useState<number | null>(null);

  const { stage } = getSceneLayout(progress);
  const scene = scenes[stage];
  // Hide the clickable areas while the picture is moving.
  const isStill = progress === stage / 2;
  const kinds = bowlEggs.map(({ color }) => colors[color % colors.length]);
  const eggCounts = storyShells.map((kind) =>
    colors.includes(kind) ? DOZEN / colors.length : 0,
  );

  useEffect(() => {
    setIsGreeting(false);
    setHighlighted(null);
  }, [stage]);

  function toggleColor(kind: ShellKind) {
    const nextColors = toggleItem(colors, kind);
    // Removing the last color brings all of them back.
    setColors(nextColors.length ? nextColors : storyShells);
  }
  function surpriseMe() {
    const otherMixes = colorMixes.filter((mix) => !isSameMix(mix, colors));
    setColors(otherMixes[Math.floor(Math.random() * otherMixes.length)]);
  }
  function handleMainAction() {
    stopAnimation();
    if (stage === BOWL) onMix(eggCounts);
    if (stage === PAN) onRecipe({ id: dish.id });
  }

  const mixSummary = storyShells
    .filter((kind) => colors.includes(kind))
    .map((kind) => eggCounts[kind] + " " + shells[kind].id)
    .join(" · ");
  const dishSummary = `${dish.recipe} · ${dish.minutes} min · 2 servings`;
  const sceneDescription = [
    "Henrietta lays a speckled egg in her nest.",
    "A glass bowl of selected eggs.",
    dish.recipe + " in the breakfast illustration.",
  ][stage];

  return (
    <div className="frame wrap">
      <div className="intro">
        <SectionHeading aria-live="polite">
          {" "}
          0{stage + 1} · {scene.label}
        </SectionHeading>
        <h1>
          {scene.title}
          <br />
          <em>{scene.subtitle}</em>
        </h1>
        <p>{scene.description}</p>
        {stage === BOWL && (
          <ShellPicker
            colors={colors}
            onToggle={toggleColor}
            onSurprise={surpriseMe}
          />
        )}
        {stage === PAN && <DishPicker dish={dish} onChange={setDish} />}
        {stage !== NEST && (
          <div role="status" className="story-summary">
            {stage === BOWL ? mixSummary : dishSummary}
          </div>
        )}
        <div className="story-actions">
          <a
            className="primary"
            href={scene.action.href}
            onClick={handleMainAction}
          >
            {scene.action.label} <span aria-hidden="true">→</span>
          </a>
          {stage === NEST ? (
            <button className="story-link" onClick={() => goTo(BOWL)}>
              Follow the journey ↓
            </button>
          ) : (
            <a href="#shop" className="story-link" onClick={stopAnimation}>
              {stage === BOWL ? "All varieties" : "Shop eggs"}
            </a>
          )}
        </div>
      </div>
      <div
        className="stage-art"
        onPointerMove={stage === NEST ? tiltTowardsMouse : undefined}
        onPointerLeave={(e) => e.currentTarget.style.removeProperty("--tilt")}
      >
        <Scene
          progress={progress}
          kinds={kinds}
          dish={dish.id}
          highlighted={highlighted}
        />
        {isStill && stage === NEST && (
          <button
            className="hen-hit"
            aria-label={
              isGreeting
                ? "Henrietta says good morning, sunshine!"
                : "Say hello to Henrietta"
            }
            aria-pressed={isGreeting}
            onClick={() => setIsGreeting(!isGreeting)}
          >
            <span>
              {isGreeting ? "Good morning, sunshine!" : "Say hi to Henrietta"}
            </span>
          </button>
        )}
        {isStill && stage === BOWL && (
          <BowlLinks
            kinds={kinds}
            highlighted={highlighted}
            onHighlight={setHighlighted}
          />
        )}
        <span className="sr">{sceneDescription}</span>
      </div>
      <Chapters stage={stage} progress={progress} goTo={goTo} />
    </div>
  );
}
