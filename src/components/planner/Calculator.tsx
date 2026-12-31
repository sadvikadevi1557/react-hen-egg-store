import { useState } from "react";
import { assortment } from "../../data/products";
import type { PlanChoice } from "../../types";
import { getShellPattern } from "../../utils/catalog";
import { money } from "../../utils/format";
import {
  type ConsumptionEstimate,
  estimateConsumption,
} from "../../utils/planning";
import Egg from "../common/Egg";
import SectionHeading from "../common/SectionHeading";
import VarietySelect from "../common/VarietySelect";

interface NumberFieldProps {
  label: string;
  value: string;
  max: string;
  onChange: (value: string) => void;
}

function NumberField({ label, value, max, onChange }: NumberFieldProps) {
  return (
    <label className="field">
      {label}
      <input
        type="number"
        min="1"
        max={max}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function Estimate({ result }: { result: ConsumptionEstimate }) {
  const extra = result.eggs - result.weekly;
  return (
    <>
      <small>Weekly household use</small>
      <h3>
        {result.weekly} {result.weekly === 1 ? "egg" : "eggs"}
      </h3>
      <p>{result.label} per week</p>
      <p>{extra ? extra + " extra each week" : "Exact fit"}</p>
      <div className="cost-row">
        Monthly estimate <b>{money(result.regular)}</b>
      </div>
      <small>
        Regular carton prices, averaged over 52 weekly purchases a year.
      </small>
    </>
  );
}

interface CalculatorProps {
  onApply: (plan: PlanChoice) => void;
}

export default function Calculator({ onApply }: CalculatorProps) {
  // Kept as text, so the fields can be empty while the user is typing.
  const [people, setPeople] = useState("3");
  const [eggsEach, setEggsEach] = useState("4");
  const [kind, setKind] = useState(0);
  const result = estimateConsumption(Number(people), Number(eggsEach), kind);
  const [firstShell, secondShell] = getShellPattern(assortment[kind]);

  return (
    <div className="calculator">
      <div>
        <SectionHeading>Egg consumption calculator</SectionHeading>
        <h2>How many eggs?</h2>
        <p>Estimate a week of breakfasts, baking and everything in between.</p>
        <div className="number-pair">
          <NumberField
            label="People at home"
            max="12"
            value={people}
            onChange={setPeople}
          />
          <NumberField
            label="Eggs each per week"
            max="14"
            value={eggsEach}
            onChange={setEggsEach}
          />
        </div>
        <VarietySelect value={kind} onChange={setKind} />
      </div>
      <div className="estimate">
        <svg className="pair-art" viewBox="0 0 190 150" aria-hidden="true">
          <ellipse cx="97" cy="126" rx="84" ry="11" fill="#153c27" />
          <Egg kind={firstShell} x={68} y={70} angle={-17} />
          <Egg kind={secondShell} x={119} y={84} angle={30} size={0.92} />
        </svg>
        <div role="status">
          {result ? (
            <Estimate result={result} />
          ) : (
            <p>
              Enter whole numbers for 1–12 people and 1–14 eggs per person each
              week.
            </p>
          )}
        </div>
        <button
          className="primary"
          disabled={!result}
          onClick={() => {
            if (result) onApply(result.plan);
          }}
        >
          Use this weekly mix <span>↓</span>
        </button>
      </div>
    </div>
  );
}
