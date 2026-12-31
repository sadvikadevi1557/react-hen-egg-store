import type { Recipe } from "../../types";
import Plate from "./Plate";

interface StepArtProps {
  recipe: Recipe;
  step: number;
}

export default function StepArt({ recipe, step }: StepArtProps) {
  if (step >= recipe.steps.length - 1) return <Plate id={recipe.id} />;
  const text = recipe.steps[step];
  // Pick the drawing from words in the instruction.
  const isWhisking = /whisk|beat|stir in/i.test(text);
  const isBoiling = /boil|saucepan|simmer/i.test(text);
  return (
    <svg
      role="img"
      aria-label={
        isWhisking
          ? "Mixing bowl and whisk"
          : isBoiling
            ? "Eggs in a saucepan"
            : "Cooking pan"
      }
      viewBox="0 0 240 140"
    >
      <circle fill="#ffebaf" cx="120" cy="70" r="69" />
      <ellipse fill="#cb9d51" opacity=".36" cx="120" cy="124" rx="76" ry="7" />
      {!isWhisking && (
        <path
          d="M165 83L224 52"
          stroke="#754928"
          strokeWidth="16"
          strokeLinecap="round"
        />
      )}
      <path
        fill={isWhisking ? "#9ecfc1" : "#234736"}
        d="M42 66H198Q192 125 144 125H96Q48 125 42 66"
      />
      <ellipse
        cx="120"
        cy="66"
        rx="78"
        ry="23"
        fill={isBoiling ? "#96c9ce" : "#ffbc19"}
        stroke="#375641"
        strokeWidth="6"
      />
      {isWhisking ? (
        <g
          className="whisk"
          fill="none"
          stroke="#375641"
          strokeWidth="4"
          strokeLinecap="round"
        >
          <path d="M144 37Q80 53 113 76Q135 85 144 37L173 9M144 37L113 76" />
          <path d="M149 33L173 9" stroke="#a8582b" strokeWidth="11" />
        </g>
      ) : isBoiling ? (
        <g fill="#fffaf0">
          <ellipse cx="94" cy="63" rx="19" ry="23" />
          <ellipse cx="143" cy="61" rx="19" ry="25" />
        </g>
      ) : (
        <g
          fill={
            /tomato/i.test(text)
              ? "#db5832"
              : /spinach/i.test(text)
                ? "#528b42"
                : "#fff3a2"
          }
        >
          <ellipse cx="95" cy="66" rx="24" ry="12" />
          <ellipse cx="144" cy="65" rx="19" ry="10" />
        </g>
      )}
      {[0, 1, 2].map((n) => (
        <circle
          key={n}
          className="cook-dot"
          style={{ animationDelay: -n * 0.45 + "s" }}
          cx={68 + n * 42}
          cy="46"
          r="5"
          fill="#fff9ef"
        />
      ))}
    </svg>
  );
}
