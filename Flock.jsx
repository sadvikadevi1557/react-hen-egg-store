import React, { useState } from "react";
import { Link } from "react-router-dom";
import { shells, money } from "./store";
import { Egg } from "./Egg";

const flock = [
  [
    "Henrietta",
    "The early riser",
    "First out of the coop and always first to find the breakfast grain.",
    "#fff9e7",
    "#244e3b",
    19,
    53,
  ],
  [
    "Pearl",
    "The quiet one",
    "Her favorite spot is a patch of shade under the apple tree.",
    "#fffdf5",
    "#9baea7",
    47,
    47,
  ],
  [
    "Misty",
    "The explorer",
    "She follows butterflies all the way to the far fence.",
    "#a7cfce",
    "#355d65",
    77,
    55,
  ],
  [
    "Olive",
    "The gardener",
    "Wherever a new green shoot appears, Olive is there to inspect it.",
    "#afb980",
    "#455735",
    29,
    77,
  ],
  [
    "Cocoa",
    "The sunbather",
    "A warm patch of dust and a long afternoon are her idea of bliss.",
    "#b97143",
    "#563728",
    58,
    75,
  ],
  [
    "Daisy",
    "The greeter",
    "She always comes running when the garden gate opens.",
    "#f1bc9d",
    "#a04f37",
    84,
    82,
  ],
  [
    "Clover",
    "The daydreamer",
    "She watches the clouds drift by from the clover patch.",
    "#b7d8bc",
    "#44684b",
    11,
    84,
  ],
];
const skies = [
  ["#ffbb7d", "#ffe9b0", "#a3bd63"],
  ["#9edbd8", "#fff4c7", "#91bd65"],
  ["#9b7caa", "#ffb77c", "#779355"],
];
function Bird({ hen, selected }) {
  const [, , , body, tail] = hen;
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
            fill={tail}
          />
          <path
            d="M79 26C65 15 77 5 85 15C84 2 98 2 96 15C111 5 111 24 100 25M102 41Q117 59 100 57"
            fill="#e05232"
          />
          <path d="M100 32l22 10-22 4" fill="#ffb923" />
          <path
            d="M24 53Q64 65 73 31C81 11 105 17 105 37Q116 85 83 94Q35 109 24 53Z"
            fill={body}
          />
          <path
            d="M43 68q32 36 55-1Q85 106 43 79"
            fill={tail}
            opacity=".17"
            stroke="none"
          />
          <path
            className="bird-wing"
            d="M41 61Q75 45 81 63Q78 87 42 77l7-6Q35 71 41 61Z"
            fill={body}
          />
          <path d="M56 69q7 0 10-6" stroke={tail} opacity=".7" />
          <circle cx="94" cy="33" r="3" />
          <ellipse cx="91" cy="44" rx="5" ry="3" fill="#e89164" stroke="none" />
          {selected && (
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
function BasketSlot({ kind, filled, birds }) {
  const slot = React.useRef(null);
  React.useLayoutEffect(() => {
    const egg = slot.current;
    const bird = birds.current[kind];
    if (!filled || !bird || !egg.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    // Animate the basket egg itself so it lands exactly in its slot at any width.
    const from = bird.getBoundingClientRect();
    const to = egg.getBoundingClientRect();
    const dx = from.left + from.width / 2 - to.left - to.width / 2;
    const dy = from.top + from.height * 0.72 - to.top - to.height / 2;
    const lift = Math.min(135, from.height * 1.25);
    const frames = Array.from({ length: 25 }, (_, i) => {
      const t = i / 24;
      const arc = 4 * t * (1 - t);
      const x = dx * (1 - t);
      const y = dy * (1 - t) - lift * arc;
      return {
        offset: t * 0.84,
        transform: `translate(${x}px, ${y}px) rotate(${arc * 26}deg) scale(${1 + arc * 0.55})`,
      };
    });
    const flight = egg.animate([
      ...frames,
      { offset: 0.91, transform: "translateY(-6px) rotate(-5deg) scale(1.05)" },
      { transform: "none" },
    ], { duration: 900, easing: "ease-in-out" });
    return () => flight.cancel();
  }, [filled, kind, birds]);

  return (
    <svg ref={slot} viewBox="-55 -62 110 124" aria-hidden="true">
      {filled ? <Egg kind={kind} /> : (
        <ellipse rx="39" ry="51" stroke="#8a997a" strokeDasharray="9 5" strokeWidth="4" fill="none" />
      )}
    </svg>
  );
}

export default function Flock() {
  const birds = React.useRef([]);
  const [index, choose] = useState(0),
    [sky, time] = useState(1),
    [fed, feed] = useState([]),
    [basket, collect] = useState([]);
  const hen = flock[index],
    product = shells[index],
    ready = fed.includes(index),
    done = basket.includes(index);
  const [top, base, grass] = skies[sky];
  return (
    <section className="wrap flock-section" id="flock">
      <div className="eyebrow">
        <span />
        Yolkfolk farm
      </div>
      <div className="flock-title">
        <h2>Meet the flock.</h2>
        <div className="studio-pills">
          {["Sunrise", "Daylight", "Sunset"].map((s, i) => (
            <button key={s} aria-pressed={sky === i} onClick={() => time(i)}>
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="pasture">
        <div
          className="field-art"
          style={{
            background: "linear-gradient(" + top + "," + base + " 58%)",
          }}
        >
          <svg
            viewBox="0 0 800 500"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <circle
              cx={[134, 410, 665][sky]}
              cy={[130, 82, 136][sky]}
              r="60"
              fill="#ffe482"
            />
            <path
              d="M21 88q10-19 36-17q25-56 66-5q36-5 47 22M499 52q21-31 44-17q24-42 62 4q25-1 35 13"
              fill="#fffbed"
              opacity=".92"
            />
            <path
              d="M0 160Q255 59 460 179Q701 90 800 122V500H0"
              fill="#69874b"
            />
            <path d="M0 116Q241 225 494 146T800 176V500H0" fill={grass} />
            <g transform="translate(570 66)" stroke="#663524" strokeWidth="4">
              <path d="M0 51L52 8H140L183 51V109H0Z" fill="#bc5338" />
              <path d="M52 7H143L196 56H102Z" fill="#264537" />
              <path
                d="M-9 59L52 6L110 58M26 108V62H78V108L26 62M26 108L78 62"
                fill="none"
                stroke="#fff6dc"
                strokeWidth="7"
              />
              <circle cx="52" cy="39" r="10" fill="#ffe9b8" />
            </g>
            <path
              d="M0 193Q320 137 800 216V500H0"
              fill={sky === 2 ? "#607946" : "#acbf61"}
            />
            <path
              d="M0 311Q280 443 800 264V500H0"
              fill={sky === 2 ? "#475e37" : "#83a750"}
            />
            <g stroke="#fff1c9" strokeWidth="9">
              <path d="M0 187L800 207M0 162L800 182" />
              {Array.from({ length: 18 }, (_, i) => (
                <path
                  key={i}
                  d={"M" + i * 48 + " " + (146 + i * 1.2) + "v60"}
                />
              ))}
            </g>
            {Array.from({ length: 76 }, (_, i) => (
              <g
                key={i}
                transform={
                  "translate(" +
                  ((i * 157) % 800) +
                  " " +
                  (223 + ((i * 79) % 275)) +
                  ")"
                }
              >
                <path
                  d="M-5-7L0 1L5-8"
                  stroke="#547531"
                  strokeWidth="3"
                  fill="none"
                />
                {i % 4 === 0 && (
                  <circle cy="-8" r="5" fill={i % 8 ? "#fffbea" : "#ffcf49"} />
                )}
              </g>
            ))}
          </svg>
          {flock.map((bird, i) => (
            <button
              aria-label={"Meet " + bird[0]}
              key={i}
              className="field-bird"
              ref={(node) => { birds.current[i] = node; }}
              data-fed={fed.includes(i)}
              style={{ left: bird[5] + "%", top: bird[6] + "%" }}
              aria-pressed={i === index}
              onClick={() => choose(i)}
            >
              <Bird
                key={fed.includes(i) ? "feeding" : "waiting"}
                hen={bird}
                selected={index === i}
              />
              {fed.includes(i) && (
                <span className="grain">
                  {[0, 1, 2, 3, 4].map((n) => (
                    <i
                      key={n}
                      style={{
                        left: n * 20 + "%",
                        animationDelay: n * 0.07 + "s",
                      }}
                    />
                  ))}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="hen-card">
          <div aria-live="polite">
            <small>{hen[1]}</small>
            <h3>{hen[0]}</h3>
            <p>{hen[2]}</p>
          </div>
          <Link
            className="hen-product"
            to={"/eggs/" + product.id}
            state={{ fromShop: true }}
          >
            <svg viewBox="-52 -65 104 130">
              <Egg kind={index} />
            </svg>
            <span>
              {product.name} ↗<small>{money(product.price)} / dozen</small>
            </span>
          </Link>
          <button
            className="primary"
            onClick={() => {
              if (done) {
                const next = flock.findIndex((_, i) => !basket.includes(i));
                if (next < 0) {
                  feed([]);
                  collect([]);
                  choose(0);
                } else choose(next);
              } else if (ready) collect([...basket, index]);
              else {
                feed([...fed, index]);
              }
            }}
          >
            {done
              ? basket.length === 7
                ? "Play again"
                : "Visit next hen"
              : ready
                ? "Collect egg"
                : "Scatter grain"}
          </button>
          <div className="farm-basket" role="status">
            Basket · {basket.length}/7
            {basket.length === 7 ? " · All colors collected!" : ""}
            <div>
              {flock.map((h, i) => (
                <BasketSlot key={i} kind={i} filled={basket.includes(i)} birds={birds} />
              ))}
            </div>
          </div>
        </div>
      </div>
      <p>
        Pick a hen, scatter grain and collect her virtual egg. These farm
        characters are fictional. Your basket is separate from your cart.
      </p>
    </section>
  );
}
