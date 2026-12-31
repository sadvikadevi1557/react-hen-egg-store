import { useState } from "react";
import type { Plan } from "../../types";
import {
  addDays,
  addMonths,
  getNextDeliveries,
  isDeliveryDay,
  today,
} from "../../utils/dates";
import { money } from "../../utils/format";
import { priceQuote } from "../../utils/planning";
import { toggleItem } from "../../utils/toggleItem";
import SectionHeading from "../common/SectionHeading";

const weekdays = ["S", "M", "T", "W", "T", "F", "S"];

const formatDate = (
  day: string,
  style: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" },
) => new Date(day).toLocaleDateString("en-US", { timeZone: "UTC", ...style });
const getMonthStart = (day: string) => day.slice(0, 7) + "-01";

function getDaysInMonth(month: string) {
  const lastDay = addDays(addMonths(month, 1), -1);
  const count = new Date(lastDay).getUTCDate();
  return Array.from({ length: count }, (_, i) => addDays(month, i));
}

interface CalendarProps {
  plan: Plan;
  onChange: (plan: Plan) => void;
}

export default function Calendar({ plan, onChange }: CalendarProps) {
  const now = today();
  const [month, setMonth] = useState(
    getMonthStart(plan.start > now ? plan.start : now),
  );
  const firstWeekday = new Date(month).getUTCDay();

  const days = getDaysInMonth(month).map((day) => ({
    day,
    isDelivery:
      !plan.paused &&
      day >= now &&
      isDeliveryDay(plan.start, plan.frequency, day),
    isSkipped: plan.skips.includes(day),
  }));
  const remaining = days.filter((d) => d.isDelivery && !d.isSkipped).length;

  return (
    <section className="calendar" id="calendar" aria-label="Delivery calendar">
      <div>
        <SectionHeading>Your saved plan</SectionHeading>
        <h3>Delivery calendar</h3>
        <p>
          {plan.paused
            ? "Plan paused. Resume to see delivery dates."
            : "Choose a highlighted date to skip it. Select it again to restore it."}
        </p>
        <strong>Next deliveries</strong>
        <div className="next-dates" role="status">
          {getNextDeliveries(plan, now).map((day) => (
            <button key={day} onClick={() => setMonth(getMonthStart(day))}>
              {formatDate(day)}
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
            disabled={month <= getMonthStart(now)}
            aria-label="Previous month"
            onClick={() => setMonth(addMonths(month, -1))}
          >
            ←
          </button>
          <strong>
            {formatDate(month, { month: "long", year: "numeric" })}
          </strong>
          <button
            aria-label="Next month"
            onClick={() => setMonth(addMonths(month, 1))}
          >
            →
          </button>
        </div>
        <div className="day-grid">
          {weekdays.map((letter, i) => (
            <b key={i}>{letter}</b>
          ))}
          {days.map(({ day, isDelivery, isSkipped }, i) => {
            const action = isSkipped ? "Restore " : "Skip ";
            return (
              <button
                key={day}
                disabled={!isDelivery}
                style={{
                  gridColumnStart: i === 0 ? firstWeekday + 1 : undefined,
                }}
                aria-label={(isDelivery ? action : "") + day}
                className={isDelivery && isSkipped ? "skipped" : ""}
                onClick={() =>
                  onChange({ ...plan, skips: toggleItem(plan.skips, day) })
                }
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        <small>
          {remaining} remaining this month ·{" "}
          {money(remaining * priceQuote(plan).delivery)}
        </small>
      </div>
    </section>
  );
}
