import type { ReactNode } from "react";
import { assortment, CARTON_SIZES } from "../../data/products";
import type { CartonSize, PlanDraft } from "../../types";
import { getShellPattern } from "../../utils/catalog";
import { money } from "../../utils/format";
import {
  MAX_CARTONS,
  type PriceQuote,
  priceQuote,
  schedules,
} from "../../utils/planning";
import Egg from "../common/Egg";
import Stepper from "../common/Stepper";
import VarietySelect from "../common/VarietySelect";

interface PlanBillProps {
  quote: PriceQuote;
  deliveriesPerYear: number;
  children: ReactNode;
}

function PlanBill({ quote, deliveriesPerYear, children }: PlanBillProps) {
  return (
    <div className="plan-bill">
      <div role="status">
        <h3>{quote.eggs} eggs per delivery</h3>
        <div className="cost-row">
          Regular price <b>{money(quote.subtotal)}</b>
        </div>
        <div className="cost-row">
          Demo savings <b>−{money(quote.savings)}</b>
        </div>
        <div className="cost-row">
          Per delivery <b>{money(quote.delivery)}</b>
        </div>
        <div className="cost-row">
          Monthly average <h3>{money(quote.monthly)}</h3>
        </div>
        <small>
          {deliveriesPerYear} deliveries per year, averaged over 12 months.
        </small>
      </div>
      {children}
    </div>
  );
}

interface PlanEditorProps {
  draft: PlanDraft;
  start: string;
  earliestStart: string;
  isStartValid: boolean;
  hasSavedPlan: boolean;
  onChange: (changes: Partial<PlanDraft>) => void;
  onSave: () => void;
}

export default function PlanEditor({
  draft,
  start,
  earliestStart,
  isStartValid,
  hasSavedPlan,
  onChange,
  onSave,
}: PlanEditorProps) {
  const quote = priceQuote(draft);
  const shellPattern = getShellPattern(assortment[draft.kind]);
  const saveLabel = hasSavedPlan ? "Update demo plan" : "Save demo plan";

  function changeCartons(size: CartonSize, amount: number) {
    const qty = draft.cartons[size] + amount;
    onChange({ cartons: { ...draft.cartons, [size]: qty } });
  }

  return (
    <div className="plan-grid">
      <div>
        <div className="number-pair">
          <VarietySelect
            label="Plan variety"
            value={draft.kind}
            onChange={(kind) => onChange({ kind })}
          />
          <label className="field">
            Delivery schedule
            <select
              value={draft.frequency}
              onChange={(e) => onChange({ frequency: Number(e.target.value) })}
            >
              {schedules.map((schedule, index) => (
                <option key={schedule.name} value={index}>
                  {schedule.name} · {schedule.discount}% off
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="field delivery-date">
          First delivery
          <input
            type="date"
            min={earliestStart}
            value={start}
            onChange={(e) => onChange({ start: e.target.value })}
          />
        </label>
        {CARTON_SIZES.map((size, index) => (
          <div className="choice" key={size}>
            <svg
              viewBox="-52 -62 104 124"
              width="32"
              height="42"
              aria-hidden="true"
            >
              <Egg kind={shellPattern[index]} />
            </svg>
            <strong>{size}-egg cartons</strong>
            <Stepper
              label={size + "-egg cartons"}
              value={draft.cartons[size]}
              disableMinus={!draft.cartons[size]}
              disablePlus={draft.cartons[size] >= MAX_CARTONS}
              onChange={(amount) => changeCartons(size, amount)}
            />
          </div>
        ))}
      </div>
      <PlanBill
        quote={quote}
        deliveriesPerYear={schedules[draft.frequency].deliveries}
      >
        <button
          className="primary"
          disabled={!quote.eggs || !isStartValid}
          onClick={onSave}
        >
          {quote.eggs ? saveLabel : "Choose a carton"}
        </button>
      </PlanBill>
    </div>
  );
}
