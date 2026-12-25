import React from "react";

// Colors from top to bottom.
const gradients = {
  steel: ["#aec7b1", "#305545", "#122b22", "#759685"],
  glass: ["#3f998e", "#e9ffff", "#83ced1", "#318479"],
  wood: ["#602e1a", "#c17b38", "#763b1b"],
  fold: ["#ffe77c", "#ffc021", "#ee9519"],
};

// Gradients and clip paths that the story scenes share.
export default function SceneDefs() {
  return (
    <defs>
      <clipPath id="bounds">
        <rect width="680" height="550" />
      </clipPath>
      {Object.entries(gradients).map(([id, colors]) => (
        <linearGradient key={id} id={id} x2="0.5" y2="1">
          {colors.map((color, n) => (
            <stop
              key={color}
              offset={n / (colors.length - 1)}
              stopColor={color}
            />
          ))}
        </linearGradient>
      ))}
      <radialGradient id="iron">
        <stop stopColor="#38594a" />
        <stop offset="1" stopColor="#10271e" />
      </radialGradient>
      <radialGradient id="yolk" cx=".38" cy=".33" r=".67">
        <stop stopColor="#ffdf39" />
        <stop offset="1" stopColor="#fa850d" />
      </radialGradient>
      {[1, -1].map((side) => (
        <clipPath key={side} id={"half" + side}>
          <path
            d={`M${-60 * side} -70H0L-9 -18L7 -8L-6 8L8 21L0 70H${-60 * side}Z`}
          />
        </clipPath>
      ))}
    </defs>
  );
}
