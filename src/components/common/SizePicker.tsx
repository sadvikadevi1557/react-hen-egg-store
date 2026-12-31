import { CARTON_SIZES } from "../../data/products";
import type { CartonSize } from "../../types";

interface SizePickerProps {
  label: string;
  value: number;
  onChange: (size: CartonSize) => void;
  className?: string;
  compact?: boolean; // Lets CSS hide the word "eggs" on small screens.
  isDisabled?: (size: CartonSize) => boolean;
  getOptionLabel?: (size: CartonSize) => string; // For screen readers.
}

// Buttons for 6, 12 and 24 eggs.
export default function SizePicker({
  label,
  value,
  onChange,
  className = "sizes",
  compact = false,
  isDisabled = () => false,
  getOptionLabel,
}: SizePickerProps) {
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
