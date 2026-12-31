import type { Sky } from "../../data/flock";

// The background behind the hens: sun, clouds, barn, fence and grass.
export default function Pasture({ sky }: { sky: Sky }) {
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="none" aria-hidden="true">
      <circle cx={sky.sun.x} cy={sky.sun.y} r="60" fill="#ffe482" />
      <path
        d="M21 88q10-19 36-17q25-56 66-5q36-5 47 22M499 52q21-31 44-17q24-42 62 4q25-1 35 13"
        fill="#fffbed"
        opacity=".92"
      />
      <path d="M0 160Q255 59 460 179Q701 90 800 122V500H0" fill="#69874b" />
      <path d="M0 116Q241 225 494 146T800 176V500H0" fill={sky.grass} />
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
      <path d="M0 193Q320 137 800 216V500H0" fill={sky.farField} />
      <path d="M0 311Q280 443 800 264V500H0" fill={sky.nearField} />
      <g stroke="#fff1c9" strokeWidth="9">
        <path d="M0 187L800 207M0 162L800 182" />
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={"M" + i * 48 + " " + (146 + i * 1.2) + "v60"} />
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
  );
}
