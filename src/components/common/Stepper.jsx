import React from "react";

export default function Stepper({
  label,
  value,
  onChange,
  disablePlus = false,
  disableMinus = false,
}) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button
        type="button"
        aria-label={"Decrease " + label}
        disabled={disableMinus}
        onClick={() => onChange(-1)}
      >
        −
      </button>
      <strong>{value}</strong>
      <button
        type="button"
        aria-label={"Increase " + label}
        disabled={disablePlus}
        onClick={() => onChange(1)}
      >
        +
      </button>
    </div>
  );
}
