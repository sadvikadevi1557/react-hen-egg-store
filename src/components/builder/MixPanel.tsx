import { presets } from "../../data/cartonDesign";
import { SHELL, shells } from "../../data/products";
import type { EggDrag } from "../../hooks/useEggDrag";
import type { CartonSize, ShellKind } from "../../types";
import { money } from "../../utils/format";
import EggIcon from "../common/EggIcon";
import SizePicker from "../common/SizePicker";
import Stepper from "../common/Stepper";

const SMALLEST_BOX = 6;
const surpriseColors = [SHELL.blue, SHELL.brown, SHELL.blush];

interface MixPanelProps {
  size: number;
  counts: number[];
  filled: number;
  activeKind: ShellKind;
  drag: EggDrag;
  onSizeChange: (size: CartonSize) => void;
  onPreset: (name: string) => void;
  onSelectKind: (kind: ShellKind) => void;
  onAddEggs: (kind: ShellKind, amount: number) => void;
}

// Choose the box size, a ready-made mix, or a number of eggs per shell.
export default function MixPanel({
  size,
  counts,
  filled,
  activeKind,
  drag,
  onSizeChange,
  onPreset,
  onSelectKind,
  onAddEggs,
}: MixPanelProps) {
  const remaining = size - filled;
  return (
    <div className="studio-tools">
      <h3>Choose your mix</h3>
      <SizePicker
        className="studio-pills"
        label="Box size"
        value={size}
        onChange={onSizeChange}
        isDisabled={(option) => option < filled}
      />
      {filled > SMALLEST_BOX && (
        <small>Remove eggs or start over to choose a smaller box.</small>
      )}
      <div className="mixes">
        {Object.entries(presets).map(([name, pattern]) => (
          <button key={name} onClick={() => onPreset(name)}>
            <span>
              {(pattern ?? surpriseColors).slice(0, 3).map((kind) => (
                <i key={kind} style={{ background: shells[kind].shell[1] }} />
              ))}
            </span>
            {name}
          </button>
        ))}
      </div>
      <div className="shell-lines">
        {shells.map((shell, kind) => (
          <div key={shell.id}>
            <button
              className="shell-name"
              {...drag.getDragHandlers(kind)}
              onClick={() => {
                if (!drag.wasDragged()) onSelectKind(kind);
              }}
              aria-pressed={activeKind === kind}
            >
              <EggIcon kind={kind} />
              <span>
                {shell.name}
                <small>{money(shell.price)} / dozen</small>
              </span>
            </button>
            <button
              className="text-link"
              disabled={!remaining}
              aria-label={"Fill remaining with " + shell.name}
              onClick={() => onAddEggs(kind, remaining)}
            >
              Fill
            </button>
            <Stepper
              label={shell.id + " eggs"}
              value={counts[kind]}
              disableMinus={!counts[kind]}
              disablePlus={!remaining}
              onChange={(amount) => onAddEggs(kind, amount)}
            />
          </div>
        ))}
      </div>
      <small>
        Each mix replaces the tray. Prices are prorated and rounded once per
        box.
      </small>
    </div>
  );
}
