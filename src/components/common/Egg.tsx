import { memo, useId } from "react";
import { shells } from "../../data/products";
import type { ShellKind } from "../../types";

const shape =
  "M0 -57 C-26 -57 -43 -12 -43 10 C-43 67 43 67 43 10 C43 -12 26 -57 0 -57";
// Pseudo-random numbers from 0 to 1, so the speckles never move.
const noise = (i: number) => Math.abs(Math.sin(i * 87.13) * 43758.5453) % 1;

interface EggProps {
  kind?: ShellKind;
  x?: number;
  y?: number;
  angle?: number;
  size?: number;
  marked?: boolean; // Adds the dark speckles of the egg in the story.
}

function EggDrawing({
  kind = 0,
  x = 0,
  y = 0,
  angle = 0,
  size = 1,
  marked = false,
}: EggProps) {
  const id = useId();
  const [light, mid, dark] = shells[kind].shell;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <defs>
        <radialGradient id={id} cx=".32" cy=".27" r=".76">
          <stop stopColor={light} />
          <stop offset=".53" stopColor={mid} />
          <stop offset=".88" stopColor={dark} />
          <stop offset="1" stopColor={mid} />
        </radialGradient>
        <clipPath id={id + "c"}>
          <path d={shape} />
        </clipPath>
      </defs>
      <path d={shape} fill={`url(#${id})`} stroke={dark} strokeWidth=".8" />
      <g clipPath={`url(#${id}c)`}>
        {Array.from({ length: kind === 1 ? 18 : 64 }, (_, i) => (
          <circle
            key={i}
            cx={noise(i) * 86 - 43}
            cy={noise(i + 305) * 112 - 56}
            r={0.22 + noise(i + 751) ** 5 * 1.3}
            fill={i % 4 ? dark : light}
            opacity={kind === 1 ? 0.16 : 0.42}
          />
        ))}
        <path
          d="M-28 -14 Q-24 -32 -14 -37"
          stroke="white"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          opacity=".47"
        />
        {marked && (
          <g fill="#773516">
            <circle cx="9" cy="-19" r="4" />
            <circle cx="19" cy="-12" r="3" />
            <circle cx="7" cy="-7" r="2.5" />
          </g>
        )}
      </g>
    </g>
  );
}

// `kind` is a shell number from data/products.ts.
const Egg = memo(EggDrawing);
export default Egg;
