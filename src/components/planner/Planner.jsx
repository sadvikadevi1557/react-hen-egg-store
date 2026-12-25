import React, { useEffect, useRef, useState } from "react";
import { assortment, DOZEN } from "../../data/products";
import { useSavedPlan } from "../../hooks/useSavedPlan";
import { addDays, isValidDay, today } from "../../utils/dates";
import { splitIntoCartons } from "../../utils/planning";
import SectionHeading from "../common/SectionHeading";
import Calculator from "./Calculator";
import Calendar from "./Calendar";
import PlanEditor from "./PlanEditor";
import SavedPlan from "./SavedPlan";

const firstDraft = {
  kind: 0,
  frequency: 0,
  cartons: splitIntoCartons(DOZEN),
};

export default function Planner({ request }) {
  const [savedPlan, setSavedPlan] = useSavedPlan();
  // Edits stay in the draft until the user saves them.
  const [draft, setDraft] = useState(savedPlan ?? firstDraft);
  const [message, setMessage] = useState("");
  const headingRef = useRef(null);

  const start = draft.start ?? addDays(today(), 1);
  // A saved plan may have started in the past, and can keep that date.
  const keepsSavedStart = start === savedPlan?.start;
  const isStartValid =
    isValidDay(start) && (start >= today() || keepsSavedStart);
  const earliestStart = keepsSavedStart && start < today() ? start : today();

  // "Plan" on a product card sends that product here.
  useEffect(() => {
    if (!request) return;
    setDraft({
      kind: assortment.findIndex((variety) => variety.id === request.baseId),
      cartons: splitIntoCartons(request.size),
      frequency: 0,
    });
    setMessage("Planning " + request.name);
  }, [request]);

  function updateDraft(changes) {
    setDraft((current) => ({ ...current, ...changes }));
    setMessage("");
  }
  function openInEditor(plan) {
    updateDraft(plan);
    headingRef.current.focus({ preventScroll: true });
    headingRef.current.scrollIntoView({ block: "start" });
  }
  function savePlan() {
    // Skipped dates only make sense while the delivery dates stay the same.
    const sameDates =
      keepsSavedStart && savedPlan.frequency === draft.frequency;
    setSavedPlan({
      ...draft,
      start,
      skips: sameDates ? savedPlan.skips : [],
      paused: savedPlan?.paused ?? false,
    });
    setMessage(savedPlan ? "Demo plan updated." : "Demo plan saved.");
  }
  function togglePause() {
    setSavedPlan({ ...savedPlan, paused: !savedPlan.paused });
    setMessage(savedPlan.paused ? "Demo plan resumed." : "Demo plan paused.");
  }
  function cancelPlan() {
    setSavedPlan(null);
    setMessage("Demo plan canceled.");
  }

  return (
    <section id="planner" className="planning" aria-label="Egg planning">
      <div className="wrap">
        <Calculator onApply={openInEditor} />
        <div id="subscription">
          <SectionHeading>Demo subscription planner</SectionHeading>
          <h2 tabIndex={-1} ref={headingRef}>
            Set your rhythm.
          </h2>
          <p>
            Plan repeat deliveries. Save one demo plan in this browser. No
            orders or charges.
          </p>
          <PlanEditor
            draft={draft}
            start={start}
            earliestStart={earliestStart}
            isStartValid={isStartValid}
            hasSavedPlan={Boolean(savedPlan)}
            onChange={updateDraft}
            onSave={savePlan}
          />
          <p role="status" className="plan-message">
            {message}
          </p>
          {savedPlan && (
            <>
              <Calendar
                key={savedPlan.start + "-" + savedPlan.frequency}
                plan={savedPlan}
                onChange={setSavedPlan}
              />
              <SavedPlan
                plan={savedPlan}
                onEdit={() => openInEditor(savedPlan)}
                onTogglePause={togglePause}
                onCancel={cancelPlan}
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
