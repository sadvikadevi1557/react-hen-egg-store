import { getEggOutline } from "../../utils/eggShape";

const FOLD_LINE = 18;
const TILT = -21; // The finished omelette lies at the same angle.
// Small air bubbles in the egg: x, y and size.
const airBubbles = [
  [-88, -34, 7],
  [-52, 58, 5],
  [-24, -78, 6],
  [38, 66, 7],
  [64, -52, 5],
  [98, 12, 6],
  [-104, 24, 4],
  [12, -18, 5],
];

// The raw egg, both while it falls and when it lands in the pan. TypeScript
// reads the types of the props from their default values.
export function RawEgg({ spread = 0, cook = 0, yolk = 1 }) {
  return (
    <g>
      <path
        d={getEggOutline(spread)}
        fill="#fffbe2"
        fillOpacity={1 - 0.25 * spread * (1 - cook)}
        stroke="#dfc368"
        strokeWidth={2 + 4 * cook}
      />
      <g transform={`scale(${1 + 0.8 * spread})`} opacity={yolk}>
        <circle r="37" fill="url(#yolk)" />
        <ellipse cx="-12" cy="-14" rx="11" ry="7" fill="#ffdf73" />
      </g>
    </g>
  );
}

interface FlatOmeletteProps {
  size: number;
  cook: number;
  fold: number;
}

// A flat, yellow egg that folds in half along FOLD_LINE.
function FlatOmelette({ size, cook, fold }: FlatOmeletteProps) {
  const outline = getEggOutline(1);
  const flip = Math.cos(Math.PI * fold); // 1 is flat, -1 is folded over
  const isUnderside = flip < 0;
  // The flap looks a little bigger while it is lifted towards the viewer.
  const lift = Math.sin(Math.PI * fold);
  const sheet = (
    <>
      <path
        d={outline}
        fill="#ffcf57"
        stroke="#e79a2b"
        strokeWidth={7 * cook}
      />
      <g fill="#ffe28d" stroke="#efb23d" strokeWidth="2" opacity={cook}>
        {airBubbles.map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
    </>
  );
  // Two halves would show a thin line between them.
  if (fold === 0) return <g transform={`scale(${size})`}>{sheet}</g>;
  return (
    <g transform={`scale(${size})`}>
      <g clipPath="url(#omelette-top)">{sheet}</g>
      <g
        transform={`translate(0 ${FOLD_LINE}) scale(${1 + 0.12 * lift} ${flip * (1 + 0.25 * lift)}) translate(0 ${-FOLD_LINE})`}
      >
        <g clipPath="url(#omelette-flap)">
          {isUnderside ? (
            <path d={outline} fill="#ee9f2a" stroke="#c9741a" strokeWidth="7" />
          ) : (
            sheet
          )}
        </g>
      </g>
    </g>
  );
}

interface FryingEggProps {
  spread: number;
  cook: number;
  fold: number;
  isOmelette: boolean;
}

// The egg cooks in the pan. All numbers go from 0 to 1.
export default function FryingEgg({
  spread,
  cook,
  fold,
  isOmelette,
}: FryingEggProps) {
  // For an omelette the yolk breaks and runs through the white.
  const mixed = isOmelette ? Math.min(1, cook * 1.6) : 0;
  return (
    <g transform={`rotate(${TILT * spread})`}>
      <clipPath id="omelette-top">
        <rect x="-170" y="-160" width="340" height={160 + FOLD_LINE + 0.5} />
      </clipPath>
      <clipPath id="omelette-flap">
        <rect x="-170" y={FOLD_LINE} width="340" height="160" />
      </clipPath>
      {mixed < 1 && <RawEgg spread={spread} cook={cook} yolk={1 - mixed} />}
      {mixed > 0 && (
        <g opacity={Math.min(1, mixed * 3)}>
          <FlatOmelette size={0.4 + 0.6 * mixed} cook={cook} fold={fold} />
        </g>
      )}
    </g>
  );
}
