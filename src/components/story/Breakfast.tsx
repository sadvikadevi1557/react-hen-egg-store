// Every dish except the omelette. `dish` is the id of the dish.
export default function Breakfast({ dish }: { dish: string }) {
  if (dish === "sunny")
    return (
      <g className="serve">
        <path
          d="M-134 33C-168-40-93-57-70-97S34-156 69-104C101-60 151-62 142 20S71 84 42 115S-111 119-134 33"
          fill="#fffdf2"
          stroke="#dd8c28"
          strokeWidth="8"
        />
        <circle r="67" fill="url(#yolk)" />
        <path
          d="M-45-21Q-34-47-11-47"
          stroke="#fff1a0"
          strokeWidth="11"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  return (
    <g className="serve">
      {dish === "toast" && (
        <g transform="rotate(12)">
          <path
            d="M-97-40C-156-147 145-175 98-44V112Q0 136-97 112Z"
            fill="#e6a358"
            stroke="#903c19"
            strokeWidth="15"
          />
          <path d="M-88-44Q-109-119 6-114T86-43V95H-88Z" fill="#ffd992" />
          <path d="M-68 77Q-114 21-61-49T55-58Q103-4 61 74Z" fill="#81a450" />
        </g>
      )}
      {[-1, 1].map((side) => (
        <g
          key={side}
          transform={
            "translate(" +
            side * (dish === "toast" ? 40 : 66) +
            " " +
            side * 29 +
            ") rotate(24)"
          }
        >
          <path
            d="M0-91C-57-91-96 83 0 83S57-91 0-91"
            fill="ivory"
            stroke="#efdbb6"
            strokeWidth="6"
          />
          <circle cy="18" r="40" fill="url(#yolk)" />
        </g>
      ))}
    </g>
  );
}
