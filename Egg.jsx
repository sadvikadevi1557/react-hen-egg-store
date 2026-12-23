import React, { useId } from "react";
import { products } from "./store.js";

const shape =
  "M0 -57 C-26 -57 -43 -12 -43 10 C-43 67 43 67 43 10 C43 -12 26 -57 0 -57";
const noise = (i) => Math.abs(Math.sin(i * 87.13) * 43758.5453) % 1;
function Shell({
  kind = 0,
  x = 0,
  y = 0,
  angle = 0,
  size = 1,
  marked = false,
}) {
  const id = useId();
  const [light, mid, dark] = products[kind].shell;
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

export const Egg = React.memo(Shell);

function PortraitImage({ product }) {
  const kind = products.findIndex(p => p.id === (product.baseId ?? product.id));
  const id = useId();
  return (
    <svg
      className="portrait"
      style={{ background: product.color }}
      viewBox="0 0 320 218"
      role="img"
      aria-label={product.name + " hen eggs"}
    >
      <defs>
        <radialGradient id={id}>
          <stop stopColor="#402914" stopOpacity=".52" />
          <stop offset="1" stopColor="#402914" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="160" cy="110" r="96" fill="#fffbed" opacity=".36" />
      <ellipse cx="164" cy="169" rx="144" ry="27" fill={`url(#${id})`} />
      <g fill="#517042" transform="translate(222 158) rotate(30)">
        <path d="M0 0q0 -52 22 -86Q4 -38 4 0M7 -19Q-27 -40 -16 -65Q9 -50 7 -19M12 -34Q19 -77 44 -74Q39 -46 12 -34M6 -11Q31 -43 53 -34Q38 -12 6 -11" />
      </g>
      <Egg kind={product.kinds?.[0] ?? (kind === 3 ? 2 : kind)} x={156} y={98} angle={7} size={1.23} />
      <Egg
        kind={product.kinds?.[1] ?? (kind === 3 ? 1 : kind)}
        x={99}
        y={119}
        angle={-25}
        size={1.18}
      />
      <ellipse cx="185" cy="171" rx="81" ry="16" fill={`url(#${id})`} />
      <Egg
        kind={product.kinds?.[2] ?? (kind === 3 ? 0 : kind)}
        x={190}
        y={131}
        angle={62}
        size={1.16}
      />
    </svg>
  );
}

export const Portrait = React.memo(PortraitImage);
