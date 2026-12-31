interface PillPickerProps {
  options: { name: string }[];
  selected: number; // Position in `options`.
  onSelect: (index: number) => void;
}

// A row of buttons where one option is selected.
export default function PillPicker({
  options,
  selected,
  onSelect,
}: PillPickerProps) {
  return (
    <div className="studio-pills">
      {options.map(({ name }, index) => (
        <button
          key={name}
          aria-pressed={selected === index}
          onClick={() => onSelect(index)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
