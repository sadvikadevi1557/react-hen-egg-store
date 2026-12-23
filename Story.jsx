import { openingMs, playStory, savedStep } from "./storyControls";
import React, { useEffect, useRef, useState } from "react";
import Landscape from "./Farm";
import { Egg } from "./Egg";
import { journey } from "./store";

const Farm = React.memo(Landscape);
const Bowl = React.memo(function Bowl({ front }) {
  const glass = "M110 220C128 524 552 524 570 220Q340 303 110 220Z";
  return front ? (
    <g fill="none" strokeLinecap="round">
      <path
        d={glass}
        fill="#a7dfdf"
        fillOpacity=".27"
        stroke="#396759"
        strokeWidth="5"
      />
      <path
        d="M150 259Q167 340 233 372M254 383l13 5M518 292q-10 28 -29 45M121 225Q326 294 559 225"
        stroke="white"
        strokeWidth="11"
      />
    </g>
  ) : (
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
      {[
        [279, 361, 33, 0],
        [395, 366, 70, 1],
        [215, 284, -32, 1],
        [465, 279, 28, 0],
        [278, 233, -8, 2],
        [401, 238, 20, 1],
      ].map(([x, y, a, k]) => (
        <Egg key={x} kind={k} x={x} y={y} angle={a} size={1.23} />
      ))}
    </g>
  );
});
function Pan({ reveal }) {
  return (
    <g>
      <circle cx="340" cy="301" r="234" fill="#ffde83" />
      <path
        d="M453 178L581 42Q623 21 630 77L480 217"
        fill="#8e4c25"
        stroke="#482c19"
        strokeWidth="9"
      />
      <circle
        cx="340"
        cy="301"
        r="200"
        fill="#173e30"
        stroke="#426550"
        strokeWidth="14"
      />
      <circle cx="340" cy="301" r="166" fill="#102e25" />
      <g transform={`translate(340 301) scale(${reveal}) rotate(-21)`}>
        <path
          d="M-150 -8C-144 -184 135 -201 157 -11Q150 53 110 28Q33 65 -32 35Q-142 58 -150 -8"
          fill="#da781e"
        />
        <path
          d="M-150 -8Q-143 -125 -42 -138Q109 -162 157 -11Q147 20 112 6Q49 35 -1 10Q-79 32 -150 -8"
          fill="#ffc224"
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
    </g>
  );
}
function Scene({ p }) {
  const j = journey(p);
  const split = j.crack;
  const shell = Math.min(1, (1 - j.reveal) * 2);
  return (
    <svg
      className={p === 0 ? "scene opening" : "scene"}
      viewBox="0 0 680 550"
      aria-hidden="true"
    >
      <defs>
        {[1, -1].map((side) => (
          <clipPath key={side} id={"half" + side}>
            <path
              d={`M${-60 * side} -70H0L-9 -18L7 -8L-6 8L8 21L0 70H${-60 * side}Z`}
            />
          </clipPath>
        ))}
      </defs>
      <g transform={`translate(0 ${j.farm})`}>
        <Farm lift={j.lift} />
      </g>
      <g transform={`translate(0 ${j.bowl})`}>
        <Bowl />
      </g>
      <g transform={`translate(0 ${j.pan})`}>
        <Pan reveal={j.reveal} />
      </g>
      <g transform={`translate(${j.x} ${j.y})`}>
        {p === 0 && (
          <g
            className="egg-glints"
            fill="#ffd248"
            stroke="#a4590c"
            strokeWidth="2"
          >
            <path d="M-68 -47 Q-65 -28 -52 -27 Q-65 -24 -68 -7 Q-71 -24 -84 -27 Q-71 -28 -68 -47Z" />
            <path d="M48 -79 Q51 -61 65 -59 Q51 -57 48 -39 Q45 -57 31 -59 Q45 -61 48 -79Z" />
            <path d="M68 -16 L72 -5 82 -1 72 3 68 15 64 3 54 -1 64 -5Z" />
          </g>
        )}
        <g className={p === 0 ? "lay" : ""}>
          <g opacity={split * (1 - j.reveal)}>
            <ellipse
              rx="57"
              ry={51 + split * 23}
              fill="#fffbe2"
              stroke="#dfc368"
              strokeWidth="2"
            />
            <circle r="37" fill="#ffad06" />
            <ellipse cx="-12" cy="-14" rx="11" ry="7" fill="#ffdf73" />
          </g>
          <g
            transform={`rotate(${split ? 360 : j.spin})`}
            opacity={split ? 0 : 1}
          >
            <Egg marked />
          </g>
          {split > 0 &&
            [1, -1].map((side) => (
              <g
                key={side}
                opacity={shell}
                transform={`translate(${-side * split * 145} ${-split * 115}) rotate(${side * split * 68})`}
              >
                <g clipPath={`url(#half${side})`}>
                  <Egg marked />
                </g>
              </g>
            ))}
        </g>
      </g>
      <g transform={`translate(0 ${j.bowl})`}>
        <Bowl front />
      </g>
    </svg>
  );
}
const copy = [
  [
    "Fresh eggs,",
    "sunny days.",
    "From chestnut brown to pearl white, discover farm-fresh hen eggs by the dozen.",
  ],
  [
    "One more",
    "in the bowl.",
    "A fresh arrival joins the others. Different shells, all laid by hens.",
  ],
  [
    "A golden",
    "finish.",
    "A crack, a sizzle, and a fluffy folded omelette. All it takes is a few good eggs.",
  ],
];
function Frame({ p, still = false }) {
  const i = journey(p).stage;
  const Title = still && i ? "h2" : "h1";
  return (
    <div className="frame wrap">
      <div className="intro">
        <div className="eyebrow">
          <span />{" "}
          {["Farm fresh hen eggs", "From nest to bowl", "From bowl to pan"][i]}
        </div>
        <Title>
          {copy[i][0]}
          <br />
          <em>{copy[i][1]}</em>
        </Title>
        <p>{copy[i][2]}</p>
        <a className="primary" href="#shop">
          Shop eggs <span aria-hidden="true">→</span>
        </a>
      </div>
      <span className="sr">
        {
          [
            "A white hen lays a speckled brown egg in a straw nest.",
            "The same egg drops into a glass bowl holding six eggs.",
            "The shell opens and the egg cooks into a folded omelette in a pan.",
          ][i]
        }
      </span>
      <Scene p={p} />
      {!still && (
        <div className="guide">
          <span aria-hidden="true">↓</span>{" "}
          {p === 1
            ? "Scroll to shop eggs"
            : p === 0.5
              ? "Scroll to cook the egg"
              : "Scroll to follow the egg"}
          <div className="track">
            <div style={{ transform: "scaleX(" + p + ")" }} />
          </div>
          0{i + 1} / 03
        </div>
      )}
    </div>
  );
}
export default function Story() {
  const ref = useRef(null);
  const [initial, setInitial] = useState(savedStep);
  const [p, setP] = useState(initial / 2);
  const [still, setStill] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => {
      if (!query.matches) {
        const step = savedStep();
        setInitial(step);
        setP(step / 2);
      }
      setStill(query.matches);
    };
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    if (still) return;
    return playStory(ref.current, initial, (progress) => {
      if (progress === 0) setInitial(0);
      setP(progress);
    });
  }, [still, initial]);
  return (
    <section
      ref={ref}
      style={{ "--steps": 2 - initial, "--opening": openingMs + "ms" }}
      className={still ? "still" : "journey"}
      aria-label="From nest to omelette"
    >
      {still ? (
        [0, 0.5, 1].map((v) => <Frame p={v} key={v} still />)
      ) : (
        <Frame p={p} />
      )}
    </section>
  );
}
