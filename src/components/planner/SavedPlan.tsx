import { assortment } from "../../data/products";
import type { Plan } from "../../types";
import { money } from "../../utils/format";
import { priceQuote, schedules } from "../../utils/planning";

interface SavedPlanProps {
  plan: Plan;
  onEdit: () => void;
  onTogglePause: () => void;
  onCancel: () => void;
}

export default function SavedPlan({
  plan,
  onEdit,
  onTogglePause,
  onCancel,
}: SavedPlanProps) {
  const cost = priceQuote(plan);
  return (
    <div className="saved-plan">
      <div>
        <h3>My demo plan · {plan.paused ? "Paused" : "Active"}</h3>
        <p>
          {assortment[plan.kind].name} · {cost.label} ·{" "}
          {schedules[plan.frequency].name}
        </p>
        <p>
          {money(cost.delivery)} per delivery ·{" "}
          {plan.paused
            ? "No deliveries while paused"
            : money(cost.monthly) + " per month on average"}
        </p>
      </div>
      <div className="plan-actions">
        <button className="text-link" onClick={onEdit}>
          Edit plan
        </button>
        <button className="text-link" onClick={onTogglePause}>
          {plan.paused ? "Resume" : "Pause"}
        </button>
        <button className="text-link" onClick={onCancel}>
          Cancel plan
        </button>
      </div>
    </div>
  );
}
