import React from "react";
import { MAX_SERVINGS } from "../../data/week";
import Stepper from "../common/Stepper";

export default function ServingsStepper({ label, value, onChange }) {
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
