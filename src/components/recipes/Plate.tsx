// The illustration of a finished recipe. `id` is the id of the recipe.
export default function Plate({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 130 126" aria-hidden="true" className="plate">
      <ellipse cx="67" cy="70" rx="59" ry="55" fill="#825531" opacity=".22" />
      <circle
        cx="64"
        cy="61"
        r="57"
        fill="#fffdf2"
        stroke="#e4d3ad"
        strokeWidth="3"
      />
      <circle
        cx="64"
        cy="61"
        r="48"
        fill="#f3ebd7"
        stroke="#537958"
        strokeWidth="2"
        strokeDasharray="3 5"
      />
      <g transform="rotate(-20 64 61)">
        {id === "sunny" && (
          <>
            <ellipse
              cx="65"
              cy="62"
              rx="45"
              ry="38"
              fill="ivory"
              stroke="#cf903c"
              strokeWidth="3"
            />
            <circle cx="69" cy="56" r="21" fill="#ffb012" />
          </>
        )}
        {id === "boiled" &&
          [46, 85].map((x) => (
            <g key={x}>
              <ellipse
                cx={x}
                cy="60"
                rx="21"
                ry="32"
                fill="ivory"
                stroke="#e4cfab"
                strokeWidth="2"
              />
              <circle cx={x} cy="66" r="14" fill="#ffb929" />
            </g>
          ))}
        {id === "omelette" && (
          <>
            <path
              d="M21 72Q27 13 80 29Q105 36 106 73Q94 89 75 81Q52 89 21 72"
              fill="#db7a1c"
            />
            <path
              d="M21 67C23 11 105 10 106 67Q93 79 76 71Q42 82 21 67"
              fill="#ffc425"
            />
            <path
              d="M32 56Q45 30 71 36"
              stroke="#ffea87"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
          </>
        )}
        {id === "toast" && (
          <>
            <rect
              x="31"
              y="24"
              width="66"
              height="78"
              rx="14"
              fill="#e6a556"
              stroke="#985422"
              strokeWidth="6"
            />
            {[0, 1, 2].map((n) => (
              <g
                key={n}
                transform={`translate(${n % 2 ? 74 : 55} ${38 + n * 23})`}
              >
                <ellipse rx="25" ry="17" fill="ivory" stroke="#f0e6cf" />
                <circle r="11" fill="#ffb922" />
              </g>
            ))}
          </>
        )}
        {id === "scramble" &&
          Array.from({ length: 26 }, (_, i) => (
            <ellipse
              key={i}
              cx={39 + ((i * 37) % 54)}
              cy={36 + ((i * 19) % 51)}
              rx="13"
              ry="10"
              fill={["#ee9311", "#ffd348", "#ffea89"][i % 3]}
            />
          ))}
        {id === "frittata" && (
          <>
            <path
              d="M64 61L103 48A42 42 0 1 0 101 81Z"
              fill="#ffc747"
              stroke="#c57326"
              strokeWidth="5"
            />
            <path d="M73 61L108 53L108 74Z" fill="#ffd858" />
          </>
        )}
        {Array.from({ length: 10 }, (_, i) => (
          <ellipse
            key={i}
            cx={36 + ((i * 17) % 54)}
            cy={39 + ((i * 13) % 42)}
            rx={id === "frittata" ? 7 : 4}
            ry={id === "frittata" ? 4 : 2}
            fill={i % 2 ? "#356536" : "#75a139"}
          />
        ))}
        {id === "scramble" &&
          [38, 64, 86].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy={i === 1 ? 86 : 50}
              r="9"
              stroke="#b7381d"
              strokeWidth="3"
              fill="#f96237"
            />
          ))}
      </g>
    </svg>
  );
}
