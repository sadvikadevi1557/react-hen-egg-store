import React from "react";
import { shells } from "../../data/products";
import EggIcon from "../common/EggIcon";

export default function ShellPalette({ activeKind, drag, onSelect }) {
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
