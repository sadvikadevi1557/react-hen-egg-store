import React from "react";
import { CARTON_SIZES } from "../../data/products";

// Buttons for 6, 12 and 24 eggs. `compact` lets CSS hide the word "eggs" on
// small screens, and `getOptionLabel` names each button for screen readers.
export default function SizePicker({
  label,
  value,
  onChange,
  className = "sizes",
  compact = false,
  isDisabled = () => false,
  getOptionLabel,
}) {
  return (
    <div className={className} role="group" aria-label={label}>
      {CARTON_SIZES.map((size) => (
        <button
          key={size}
          disabled={isDisabled(size)}
          aria-label={getOptionLabel?.(size)}
          aria-pressed={value === size}
          onClick={() => onChange(size)}
        >
          {size}
          {compact ? <span> eggs</span> : " eggs"}
        </button>
      ))}
    </div>
  );
}
