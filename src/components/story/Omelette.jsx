import React from "react";

export default function Omelette({ reveal }) {
  return (
    <g
      className={reveal > 0.85 ? "cooked" : ""}
      transform={`translate(340 301) scale(${reveal}) rotate(-21)`}
    >
      <ellipse className="folding" rx="149" ry="122" fill="#ffcf57" />
      <path
        d="M-150 -8C-144 -184 135 -201 157 -11Q150 53 110 28Q33 65 -32 35Q-142 58 -150 -8"
        fill="#da781e"
      />
      <path
        d="M-150 -8Q-143 -125 -42 -138Q109 -162 157 -11Q147 20 112 6Q49 35 -1 10Q-79 32 -150 -8"
        fill="url(#fold)"
      />
      <path
        d="M-117 -39Q-82 -125 19 -115M55 -104l27 15"
        stroke="#ffe888"
        fill="none"
        strokeWidth="12"
        strokeLinecap="round"
      />
      {Array.from({ length: 22 }, (_, i) => (
        <rect
          className="herb"
          style={{ animationDelay: i * 0.016 + "s" }}
          key={i}
          width="17"
          height="7"
          rx="3"
          fill={["#47712b", "#e38e13", "#fff097"][i % 3]}
          transform={`translate(${((i * 71) % 194) - 97} ${((-i * 29) % 68) - 8}) rotate(${53 * i})`}
        />
      ))}
      <path
        fill="#78ab43"
        d="M0 -55Q-60 -60 -47 -95Q-7 -99 0 -55Q4 -111 42 -101Q50 -64 0 -55"
      />
    </g>
  );
}
