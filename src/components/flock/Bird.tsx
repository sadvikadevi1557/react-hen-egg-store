import type { Hen } from "../../data/flock";

interface BirdProps {
  hen: Hen;
  isSelected: boolean;
}

export default function Bird({ hen, isSelected }: BirdProps) {
  const { bodyColor, tailColor } = hen;
  return (
    <svg viewBox="0 0 128 120" aria-hidden="true">
      <ellipse cx="65" cy="107" rx="48" ry="8" fill="#27452c" opacity=".24" />
      <g
        stroke="#233e2f"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path
          d="M50 87v17l-9 4m9-4 9 4M76 87v17l-9 4m9-4 9 4"
          stroke="#9c5625"
          fill="none"
        />
        <g className="bird-body">
          <path
            d="M44 78Q2 75 6 57L21 60Q-8 31 27 46Q4 9 35 32L51 59"
            fill={tailColor}
          />
          <path
            d="M79 26C65 15 77 5 85 15C84 2 98 2 96 15C111 5 111 24 100 25M102 41Q117 59 100 57"
            fill="#e05232"
          />
          <path d="M100 32l22 10-22 4" fill="#ffb923" />
          <path
            d="M24 53Q64 65 73 31C81 11 105 17 105 37Q116 85 83 94Q35 109 24 53Z"
            fill={bodyColor}
          />
          <path
            d="M43 68q32 36 55-1Q85 106 43 79"
            fill={tailColor}
            opacity=".17"
            stroke="none"
          />
          <path
            className="bird-wing"
            d="M41 61Q75 45 81 63Q78 87 42 77l7-6Q35 71 41 61Z"
            fill={bodyColor}
          />
          <path d="M56 69q7 0 10-6" stroke={tailColor} opacity=".7" />
          <circle cx="94" cy="33" r="3" />
          <ellipse cx="91" cy="44" rx="5" ry="3" fill="#e89164" stroke="none" />
          {isSelected && (
            <path
              d="M49 24C30 13 47 3 50 13C60 1 69 15 49 24Z"
              fill="#ffc438"
              strokeWidth="2"
            />
          )}
        </g>
      </g>
    </svg>
  );
}
