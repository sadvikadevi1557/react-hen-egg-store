// Days are "YYYY-MM-DD" strings. The math uses UTC, so daylight saving time
// can never move a delivery to another day.
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKLY = 0;
const MONTHLY = 2;

interface DeliverySchedule {
  start: string;
  frequency: number;
  skips: string[];
  paused?: boolean;
}

const toDay = (date: Date) => date.toISOString().slice(0, 10);

export function today() {
  const now = new Date();
  return toDay(
    new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())),
  );
}

export function isValidDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(value);
  return Number.isFinite(+date) && toDay(date) === value;
}

export function addDays(day: string, amount: number) {
  return toDay(new Date(+new Date(day) + amount * DAY_MS));
}

// January 31 plus one month is the last day of February.
export function addMonths(day: string, amount: number) {
  const start = new Date(day);
  const year = start.getUTCFullYear();
  const month = start.getUTCMonth() + amount;
  const lastDate = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return toDay(
    new Date(Date.UTC(year, month, Math.min(lastDate, start.getUTCDate()))),
  );
}

export function isDeliveryDay(start: string, frequency: number, day: string) {
  if (day < start) return false;
  const startDate = new Date(start);
  const date = new Date(day);
  if (frequency === MONTHLY) {
    const months =
      (date.getUTCFullYear() - startDate.getUTCFullYear()) * 12 +
      date.getUTCMonth() -
      startDate.getUTCMonth();
    return addMonths(start, months) === day;
  }
  const interval = frequency === WEEKLY ? 7 : 14;
  return (+date - +startDate) % (interval * DAY_MS) === 0;
}

// Returns the next three deliveries, looking at most two years ahead.
export function getNextDeliveries(plan: DeliverySchedule, from: string) {
  if (plan.paused) return [];
  const deliveries: string[] = [];
  let day = plan.start > from ? plan.start : from;
  for (let i = 0; i < 730 && deliveries.length < 3; i++) {
    if (
      isDeliveryDay(plan.start, plan.frequency, day) &&
      !plan.skips.includes(day)
    )
      deliveries.push(day);
    day = addDays(day, 1);
  }
  return deliveries;
}
