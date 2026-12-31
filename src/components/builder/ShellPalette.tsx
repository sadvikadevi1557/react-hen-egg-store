import { shells } from "../../data/products";
import type { EggDrag } from "../../hooks/useEggDrag";
import type { ShellKind } from "../../types";
import EggIcon from "../common/EggIcon";

interface ShellPaletteProps {
  activeKind: ShellKind;
  drag: EggDrag;
  onSelect: (kind: ShellKind) => void;
}

export default function ShellPalette({
  activeKind,
  drag,
  onSelect,
}: ShellPaletteProps) {
  return (
    <div className="palette">
      {shells.map((shell, kind) => (
        <button
          key={shell.id}
          {...drag.getDragHandlers(kind)}
          aria-pressed={activeKind === kind}
          aria-label={"Select " + shell.name}
          onClick={() => {
            if (!drag.wasDragged()) onSelect(kind);
          }}
        >
          <EggIcon kind={kind} />
        </button>
      ))}
    </div>
  );
}
