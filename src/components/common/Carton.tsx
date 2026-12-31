import { memo, useId } from "react";
import { SHELL, shells } from "../../data/products";
import type { CartonSize, Product } from "../../types";
import {
  describeContents,
  getShellPattern,
  getVariety,
} from "../../utils/catalog";

// Label colors. Seasonal cartons have their own, others follow the first shell.
const inkByShell = [
  "#325a37",
  "#24534c",
  "#25465d",
  "#9b492e",
  "#466647",
  "#793e36",
  "#61503e",
];
const inkBySeason: Partial<Record<string, string>> = {
  summer: "#995926",
  winter: "#264936",
  valentine: "#992d49",
  autumn: "#88411e",
  spring: "#4a7150",
  easter: "#695687",
};

interface CartonLayout {
  cols: number;
  colGap: number;
  rowGap: number;
  eggScale: number;
}

const layouts: Record<CartonSize, CartonLayout> = {
  6: { cols: 3, colGap: 68, rowGap: 54, eggScale: 1.1 },
  12: { cols: 6, colGap: 44, rowGap: 54, eggScale: 0.96 },
  24: { cols: 6, colGap: 44, rowGap: 31, eggScale: 0.65 },
};

interface CartonProps {
  product: Product;
  open?: boolean;
}

function Carton({ product, open = true }: CartonProps) {
  // SVG ids are global, so each carton needs its own prefix.
  const uid = useId();
  const ref = (name: string) => "url(#" + uid + name + ")";
  const variety = getVariety(product);
  const pattern = getShellPattern(product);
  const { size } = product;
  const { cols, colGap, rowGap, eggScale } = layouts[size];
  const rows = size / cols;
  const width = colGap * cols + 18,
    height = rowGap * rows + 13;
  const ink = inkBySeason[variety.id] ?? inkByShell[pattern[0]];
  return (
    <svg
      viewBox="0 0 360 245"
      className={"portrait carton-art" + (open ? " unpacked" : "")}
      role="img"
      aria-label={product.name + ", " + describeContents(product)}
      style={{ background: product.color }}
    >
      <defs>
        {[...new Set(pattern)].map((k) => (
          <radialGradient id={uid + "egg" + k} key={k} cx=".33" cy=".23" r=".8">
            {shells[k].shell.map((color, i) => (
              <stop offset={[0, 0.6, 1][i]} key={i} stopColor={color} />
            ))}
          </radialGradient>
        ))}
        <linearGradient id={uid + "paper"} x2=".2" y2="1">
          <stop stopColor="#fff0c9" />
          <stop offset=".52" stopColor="#dcb27e" />
          <stop offset="1" stopColor="#bf8652" />
        </linearGradient>
        <radialGradient id={uid + "well"}>
          <stop stopColor="#603217" />
          <stop offset=".8" stopColor="#945932" />
          <stop offset="1" stopColor="#ffda99" />
        </radialGradient>
        <g id={uid + "dots"} fill="#713414" opacity=".38">
          {Array.from({ length: 26 }, (_, i) => (
            <circle
              key={i}
              cx={Math.sin(i * 2.23) * 12}
              cy={Math.cos(i * 9.8) * 17}
              r={0.35 + (i % 4) * 0.2}
            />
          ))}
        </g>
        <g id={uid + "sprig"} fill="#496e43">
          <path d="M0 0q5-38 48-63Q15-27 0 0M9-21Q-2-57 18-64Q19-42 9-21M17-31Q30-55 60-43Q48-25 17-31M34-51Q26-75 57-83Q55-66 34-51" />
          <circle cx="9" cy="-57" r="6" fill="#fff9de" />
          <circle cx="23" cy="-65" r="4" fill="#f5ae22" />
        </g>
      </defs>
      <circle cx="180" cy="127" r="110" fill="#fff9e9" opacity=".45" />
      <use
        href={"#" + uid + "sprig"}
        transform="translate(275 102) rotate(9)"
      />
      <use
        href={"#" + uid + "sprig"}
        transform="translate(79 156) rotate(187)"
      />
      <g transform="translate(180 137) rotate(-7)">
        {[15, 11, 7].map((d) => (
          <rect
            key={d}
            x={-width / 2 - d / 3}
            y={-height / 2 + d}
            width={width + d * 0.66}
            height={height}
            rx="20"
            fill="#5c381c"
            opacity=".12"
          />
        ))}
        <rect
          x={-width / 2}
          y={-height / 2 + 8}
          width={width}
          height={height}
          rx="16"
          fill="#98613b"
        />
        <rect
          x={-width / 2}
          y={-height / 2}
          width={width}
          height={height}
          rx="16"
          fill={ref("paper")}
          stroke="#ffe4b4"
          strokeWidth="3"
        />
        {Array.from({ length: size }, (_, i) => {
          const k = pattern[i % 6];
          const x = ((i % cols) - (cols - 1) / 2) * colGap,
            y = (Math.floor(i / cols) - (rows - 1) / 2) * rowGap;
          return (
            <g
              key={i}
              transform={
                "translate(" + x + " " + y + ") scale(" + eggScale + ")"
              }
            >
              <ellipse rx="23" ry="26" fill={ref("well")} />
              <g transform={"rotate(" + (i % 2 ? 7 : -6) + ")"}>
                <path
                  d="M0-26C-12-26-19-6-19 4C-19 29 19 29 19 4C19-6 12-26 0-26Z"
                  fill={ref("egg" + k)}
                />
                {k !== SHELL.white && (
                  <use
                    href={"#" + uid + "dots"}
                    transform={"rotate(" + (i % 2 ? 180 : 0) + ")"}
                  />
                )}
                <ellipse
                  cx="-8"
                  cy="-12"
                  rx="3"
                  ry="7"
                  fill="white"
                  opacity=".56"
                  transform="rotate(22 -8 -12)"
                />
              </g>
            </g>
          );
        })}
        <g aria-hidden="true">
          <rect
            x="-39"
            y={height / 2 - 4}
            width="78"
            height="17"
            rx="6"
            fill={ink}
          />
          <text
            x="0"
            y={height / 2 + 8}
            fill="#fff8d9"
            fontSize="13"
            fontFamily="Georgia,serif"
            fontWeight="bold"
            textAnchor="middle"
          >
            Yolkfolk
          </text>
        </g>
        <g className="carton-lid" aria-hidden="true">
          <rect
            x={-width / 2}
            y={-height / 2}
            width={width}
            height={height}
            rx="16"
            fill={ref("paper")}
            stroke="#f6dbab"
            strokeWidth="3"
          />
          <rect
            x={-width / 2 + 7}
            y={-height / 2 + 7}
            width={width - 14}
            height={height - 14}
            rx="12"
            fill={ink}
          />
          <rect
            x={-width / 2 + 12}
            y={-height / 2 + 12}
            width={width - 24}
            height={height - 24}
            rx="10"
            stroke="#ffe3a8"
            strokeDasharray="2 4"
            fill="none"
          />
          <g textAnchor="middle" fill="#fffbea">
            <text y="-28" fontSize="10" letterSpacing="2">
              {size} HEN EGGS
            </text>
            <text
              y="6"
              fontFamily="Georgia,serif"
              fontSize="35"
              fontWeight="bold"
              letterSpacing="-2"
            >
              Yolkfolk
            </text>
            <text y="28" fontSize="14" fill="#ffe69e" fontWeight="600">
              {variety.name}
            </text>
          </g>
        </g>
      </g>
    </svg>
  );
}

export default memo(Carton);
