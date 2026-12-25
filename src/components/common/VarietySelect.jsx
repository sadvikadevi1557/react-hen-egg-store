import React from "react";
import { assortment } from "../../data/products";
import { money } from "../../utils/format";

// `value` is the position of the variety in the assortment.
export default function VarietySelect({
  value,
  onChange,
  label = "Egg variety",
}) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {assortment.map((variety, index) => (
          <option key={variety.id} value={index}>
            {variety.name} · {money(variety.price)} / dozen
          </option>
        ))}
      </select>
    </label>
  );
}
