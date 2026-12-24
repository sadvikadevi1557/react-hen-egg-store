// Civil dates use UTC arithmetic to keep delivery days stable across DST.
export const iso = (date) => date.toISOString().slice(0, 10);
export function today() {
  const now = new Date();
  return iso(
    new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())),
  );
}
export function validDay(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(value);
  return Number.isFinite(+date) && iso(date) === value;
}
export const plusDays = (key, n) =>
  iso(new Date(+new Date(key) + n * 86400000));
export function plusMonths(key, n) {
  const start = new Date(key);
  const year = start.getUTCFullYear(),
    month = start.getUTCMonth() + n;
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return iso(
    new Date(Date.UTC(year, month, Math.min(last, start.getUTCDate()))),
  );
}
export function scheduled(start, frequency, key) {
  if (key < start) return false;
  if (frequency !== 2)
    return (
      (+new Date(key) - new Date(start)) %
        ((frequency === 0 ? 7 : 14) * 86400000) ===
      0
    );
  const a = new Date(start),
    b = new Date(key);
  return (
    plusMonths(
      start,
      (b.getUTCFullYear() - a.getUTCFullYear()) * 12 +
        b.getUTCMonth() -
        a.getUTCMonth(),
    ) === key
  );
}
export function upcoming(plan, from) {
  if (plan.paused) return [];
  const result = [];
  let d = plan.start > from ? plan.start : from;
  for (let i = 0; i < 730 && result.length < 3; i++, d = plusDays(d, 1)) {
    if (scheduled(plan.start, plan.frequency, d) && !plan.skips.includes(d))
      result.push(d);
  }
  return result;
}
