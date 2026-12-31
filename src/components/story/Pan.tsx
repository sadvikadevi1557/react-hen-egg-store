import Breakfast from "./Breakfast";
import FryingEgg from "./FryingEgg";
import Omelette from "./Omelette";

interface PanProps {
  spread: number;
  cook: number;
  fold: number;
  serve: number;
  dish: string; // The id of the dish.
}

// `spread`, `cook`, `fold` and `serve` go from 0 to 1, one after the other.
export default function Pan({ spread, cook, fold, serve, dish }: PanProps) {
  const isOmelette = dish === "omelette";
  // Only the omelette folds, so the other dishes are ready earlier.
  const reveal = isOmelette ? serve : fold;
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
      <g transform="translate(340 301)" opacity={spread}>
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
      <g transform="translate(340 301)">
        {spread > 0 && reveal < 1 && (
          <g opacity={isOmelette ? 1 : Math.min(1, 2 - 2 * reveal)}>
            <FryingEgg
              spread={spread}
              cook={cook}
              fold={fold}
              isOmelette={isOmelette}
            />
          </g>
        )}
        {isOmelette ? (
          <Omelette reveal={reveal} />
        ) : (
          <g
            key={dish}
            opacity={Math.min(1, 2 * reveal)}
            transform={`scale(${0.85 + 0.15 * reveal})`}
          >
            <Breakfast dish={dish} />
          </g>
        )}
      </g>
      {reveal > 0.8 && (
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
