import { memo } from "react";
import { bowlEggs, FALLING_EGG } from "../../data/story";
import type { ShellKind } from "../../types";
import Egg from "../common/Egg";

const glass = "M110 220C128 524 552 524 570 220Q340 303 110 220Z";
export const HIGHLIGHT_LIFT = -16;

interface BowlBackProps {
  kinds: ShellKind[]; // One shell for each egg in the bowl.
  highlighted: number | null; // Position of the egg under the mouse.
}

// The bowl is drawn in two layers, so the falling egg can land between them.
export const BowlBack = memo(function BowlBack({
  kinds,
  highlighted,
}: BowlBackProps) {
  return (
    <g>
      <circle cx="340" cy="283" r="233" fill="#fbe8ab" />
      <ellipse cx="340" cy="459" rx="218" ry="19" fill="#e2d8b6" />
      <path d={glass} fill="#8ebeb6" stroke="#396759" strokeWidth="6" />
      <ellipse
        cx="340"
        cy="220"
        rx="230"
        ry="45"
        fill="#d7ebe2"
        stroke="#396759"
        strokeWidth="6"
      />
      {bowlEggs.slice(0, FALLING_EGG).map(({ x, y, angle }, index) => (
        <g key={x} transform={"translate(" + x + " " + y + ")"}>
          {/* A new key drops the egg again when its color changes. */}
          <g
            key={kinds[index]}
            className="settle"
            style={{ animationDelay: index * 0.04 + "s" }}
          >
            <ellipse cy="46" rx="51" ry="23" fill="#223f36" opacity=".18" />
            <Egg
              kind={kinds[index]}
              y={highlighted === index ? HIGHLIGHT_LIFT : 0}
              angle={angle}
              size={1.23}
            />
          </g>
        </g>
      ))}
    </g>
  );
});

export const BowlFront = memo(function BowlFront() {
  return (
    <g fill="none" strokeLinecap="round">
      <path
        d={glass}
        fill="url(#glass)"
        fillOpacity=".4"
        stroke="#396759"
        strokeWidth="5"
      />
      <path
        d="M150 259Q167 340 233 372M254 383l13 5M518 292q-10 28 -29 45M121 225Q326 294 559 225"
        stroke="white"
        strokeWidth="11"
      />
    </g>
  );
});
