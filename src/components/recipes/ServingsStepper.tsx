import { MAX_SERVINGS } from "../../data/week";
import Stepper from "../common/Stepper";

interface ServingsStepperProps {
  label: string;
  value: number;
  onChange: (servings: number) => void;
}

export default function ServingsStepper({
  label,
  value,
  onChange,
}: ServingsStepperProps) {
  return (
    <Stepper
      label={label}
      value={value}
      disableMinus={value === 1}
      disablePlus={value === MAX_SERVINGS}
      onChange={(amount) => onChange(value + amount)}
    />
  );
}
