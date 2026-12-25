import React from "react";
import Breakfast from "./Breakfast";
import Omelette from "./Omelette";

// `reveal` goes from 0 to 1 as the dish appears.
export default function Pan({ reveal, dish }) {
  return (
    <g>
      <circle cx="340" cy="301" r="234" fill="#ffde83" />
      <path
        d="M453 178L581 42Q623 21 630 77L480 217"
        fill="url(#wood)"
        stroke="#482c19"
        strokeWidth="9"
      />
      <circle
        cx="340"
        cy="301"
        r="200"
        fill="#173e30"
        stroke="url(#steel)"
        strokeWidth="14"
      />
      <circle cx="340" cy="301" r="166" fill="url(#iron)" />
      <path
        d="M506 167l85-90"
        stroke="#ffce85"
        strokeWidth="7"
        opacity=".55"
        strokeLinecap="round"
      />
      <g transform="translate(340 301)" opacity={reveal}>
        {Array.from({ length: 22 }, (_, n) => (
          <g
            key={n}
            transform={
              "rotate(" + n * 137 + ") translate(0 " + (142 + (n % 4) * 5) + ")"
            }
          >
            <circle
              className="bubble"
              style={{ animationDelay: -n * 0.21 + "s" }}
              r={3 + (n % 6)}
              fill="#ffe58b"
              stroke="#fff8ce"
            />
          </g>
        ))}
      </g>
      {dish === "omelette" ? (
        <Omelette reveal={reveal} />
      ) : (
        <g key={dish} transform={"translate(340 301) scale(" + reveal + ")"}>
          <Breakfast dish={dish} />
        </g>
      )}
      {reveal > 0.93 && (
        <g fill="none" stroke="#fff8d9" strokeLinecap="round" strokeWidth="8">
          {[0, 1, 2].map((n) => (
            <path
              className="steam"
              key={n}
              style={{ animationDelay: -n * 0.61 + "s" }}
              d={"M" + (290 + n * 45) + " 193q-26-28 0-52t0-52"}
            />
          ))}
        </g>
      )}
    </g>
  );
}
