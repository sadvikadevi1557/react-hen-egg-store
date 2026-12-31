import { assortment } from "../../data/products";
import { money } from "../../utils/format";

interface VarietySelectProps {
  value: number; // Position of the variety in the assortment.
  onChange: (value: number) => void;
  label?: string;
}

export default function VarietySelect({
  value,
  onChange,
  label = "Egg variety",
}: VarietySelectProps) {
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
