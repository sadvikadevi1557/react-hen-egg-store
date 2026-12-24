import React, { useState } from "react";
import { today, plusDays, plusMonths, scheduled, upcoming } from "./dates";
import { quote } from "./planning";
import { money } from "./store";
const format = (key, style = { month: "short", day: "numeric" }) =>
  new Date(key).toLocaleDateString("en-US", { timeZone: "UTC", ...style });
export default function Calendar({ plan, change }) {
  const now = today(),
    first = plan.start > now ? plan.start : now;
  const [month, set] = useState(first.slice(0, 7) + "-01");
  const days = new Date(
    +new Date(plusMonths(month, 1)) - 86400000,
  ).getUTCDate();
  const next = upcoming(plan, now);
  const active = [];
  function toggle(key) {
    change({
      ...plan,
      skips: plan.skips.includes(key)
        ? plan.skips.filter((d) => d !== key)
        : [...plan.skips, key],
    });
  }
  return (
    <section className="calendar" id="calendar" aria-label="Delivery calendar">
      <div>
        <div className="eyebrow">
          <span />
          Your saved plan
        </div>
        <h3>Delivery calendar</h3>
        <p>
          {plan.paused
            ? "Plan paused. Resume to see delivery dates."
            : "Choose a highlighted date to skip it. Select it again to restore it."}
        </p>
        <strong>Next deliveries</strong>
        <div className="next-dates" role="status">
          {next.map((d) => (
            <button key={d} onClick={() => set(d.slice(0, 7) + "-01")}>
              {format(d)}
            </button>
          ))}
        </div>
        <small>
          Demo schedule only. Skips affect this calendar. The planner shows the
          regular monthly average.
        </small>
      </div>
      <div>
        <div className="packing-head">
          <button
            disabled={month <= now.slice(0, 7) + "-01"}
            aria-label="Previous month"
            onClick={() => set(plusMonths(month, -1))}
          >
            ←
          </button>
          <strong>{format(month, { month: "long", year: "numeric" })}</strong>
          <button
            aria-label="Next month"
            onClick={() => set(plusMonths(month, 1))}
          >
            →
          </button>
        </div>
        <div className="day-grid">
          {"SMTWTFS".split("").map((d, i) => (
            <b key={i}>{d}</b>
          ))}
          {Array.from({ length: days }, (_, i) => {
            const day = plusDays(month, i),
              skip = plan.skips.includes(day);
            const enabled =
              !plan.paused &&
              day >= now &&
              scheduled(plan.start, plan.frequency, day);
            if (enabled && !skip) active.push(day);
            return (
              <button
                key={day}
                disabled={!enabled}
                style={{
                  gridColumnStart:
                    i === 0 ? new Date(month).getUTCDay() + 1 : undefined,
                }}
                aria-label={
                  (enabled ? (skip ? "Restore " : "Skip ") : "") + day
                }
                className={enabled && skip ? "skipped" : ""}
                onClick={() => toggle(day)}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <small>
          {active.length} remaining this month ·{" "}
          {money(active.length * quote(plan).delivery)}
        </small>
      </div>
    </section>
  );
}
