import type { CSSProperties } from "react";
import { stickers, wraps } from "../../data/cartonDesign";
import type { CartonDesign } from "../../types";

// The flat label of a custom carton.
export default function Lid({ design }: { design: CartonDesign }) {
  const sticker = stickers[design.sticker];
  return (
    <div
      className="box-lid"
      style={{ "--wrap": wraps[design.wrap].color } as CSSProperties}
    >
      <div>
        <svg className="sprigs" viewBox="-54 -16 108 32" aria-hidden="true">
          <path
            d="M0-14C-6-14-11-4-11 3a11 11 0 0 0 22 0C11-4 6-14 0-14"
            fill="#fff"
            stroke="#254637"
            strokeWidth="2"
          />
          <circle cy="4" r="7" fill="#ffc32f" />
          {[-1, 1].map((n) => (
            <path
              key={n}
              transform={"scale(" + n + " 1)"}
              fill="#507549"
              d="M15 4Q31-7 49 0Q33-3 15 6M25 1Q18-1 17-10Q27-9 25 1M34-2Q33-12 44-12Q43-4 34-2M27 3Q31 12 43 7Q39 1 27 3"
            />
          ))}
        </svg>
        <strong>{design.label.trim() || "Yolkfolk"}</strong>
        {design.message.trim() && <span>{design.message}</span>}
        <small>YOLKFOLK · {design.slots.length} HEN EGGS</small>
      </div>
      <b aria-label={sticker.name}>{sticker.symbol}</b>
    </div>
  );
}
