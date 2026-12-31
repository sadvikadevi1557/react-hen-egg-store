import type { Ref } from "react";
import { shells } from "../../data/products";
import type { EggDrag } from "../../hooks/useEggDrag";
import type { CartonDesign } from "../../types";
import EggIcon from "../common/EggIcon";
import Lid from "../common/Lid";

interface EggTrayProps {
  ref: Ref<HTMLDivElement>;
  design: CartonDesign;
  isClosed: boolean;
  drag: EggDrag;
  movingSpot: number | null;
  onSpotClick: (spot: number) => void;
}

export default function EggTray({
  ref,
  design,
  isClosed,
  drag,
  movingSpot,
  onSpotClick,
}: EggTrayProps) {
  const tray = design.slots;
  return (
    <div ref={ref} className={"case" + (isClosed ? " sealed" : "")}>
      <div
        className={"tray " + (tray.length === 6 ? "half" : "")}
        inert={isClosed}
      >
        {tray.map((kind, spot) => (
          <button
            type="button"
            key={spot}
            className="cup"
            data-cup={spot}
            aria-label={
              "Spot " +
              (spot + 1) +
              ", " +
              (kind === null ? "empty" : shells[kind].name)
            }
            data-over={drag.targetSpot === spot || movingSpot === spot}
            {...drag.getDragHandlers(kind, spot)}
            onClick={() => {
              if (!drag.wasDragged()) onSpotClick(spot);
            }}
          >
            {kind !== null && <EggIcon key={kind} kind={kind} />}
          </button>
        ))}
      </div>
      {isClosed && (
        <>
          <Lid design={design} />
          <span className="spark" aria-hidden="true">
            ✦
          </span>
        </>
      )}
    </div>
  );
}
