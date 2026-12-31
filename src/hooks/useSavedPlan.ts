import { assortment, CARTON_SIZES } from "../data/products";
import type { CartonCounts, Plan, Unchecked } from "../types";
import { addDays, isValidDay, today } from "../utils/dates";
import { MAX_CARTONS, schedules } from "../utils/planning";
import { parseList, useLocalStorage } from "./useLocalStorage";

function isCartonCounts(data: unknown): data is CartonCounts {
  const cartons = data as Unchecked<CartonCounts> | null | undefined;
  return CARTON_SIZES.every((size) => {
    const qty = cartons?.[size];
    return (
      typeof qty === "number" &&
      Number.isInteger(qty) &&
      qty >= 0 &&
      qty <= MAX_CARTONS
    );
  });
}

const isFrequency = (data: unknown): data is number =>
  typeof data === "number" &&
  Number.isInteger(data) &&
  Boolean(schedules[data]);

// In the app a plan uses `kind`, the position of the variety in the
// assortment. Storage uses the variety id, which stays correct when new
// varieties are added.
interface StoredPlan extends Plan {
  id: string;
}

function parsePlan(data: unknown): Plan | null {
  if (!data) return null;
  const { id, cartons, frequency, start, skips, paused } =
    data as Unchecked<StoredPlan>;
  const kind = assortment.findIndex((variety) => variety.id === id);
  if (kind < 0 || !isFrequency(frequency) || !isCartonCounts(cartons))
    return null;
  return {
    kind,
    cartons,
    frequency,
    start: isValidDay(start) ? start : addDays(today(), 1),
    skips: parseList(skips).filter(isValidDay),
    paused: Boolean(paused),
  };
}

const serializePlan = (plan: Plan | null): StoredPlan | null =>
  plan && { ...plan, id: assortment[plan.kind].id };

export function useSavedPlan() {
  return useLocalStorage("yolkfolk.plan.v1", {
    parse: parsePlan,
    serialize: serializePlan,
  });
}
