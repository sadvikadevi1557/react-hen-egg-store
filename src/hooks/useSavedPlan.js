import { assortment, CARTON_SIZES } from "../data/products";
import { addDays, isValidDay, today } from "../utils/dates";
import { MAX_CARTONS, schedules } from "../utils/planning";
import { parseList, useLocalStorage } from "./useLocalStorage";

// In the app a plan uses `kind`, the position of the variety in the
// assortment. Storage uses the variety id, which stays correct when new
// varieties are added.
function parsePlan(data) {
  if (!data) return null;
  const kind = assortment.findIndex((variety) => variety.id === data.id);
  const validCartons = CARTON_SIZES.every((size) => {
    const qty = data.cartons?.[size];
    return Number.isInteger(qty) && qty >= 0 && qty <= MAX_CARTONS;
  });
  const validSchedule =
    Number.isInteger(data.frequency) && Boolean(schedules[data.frequency]);
  if (kind < 0 || !validSchedule || !validCartons) return null;
  return {
    kind,
    cartons: data.cartons,
    frequency: data.frequency,
    start: isValidDay(data.start) ? data.start : addDays(today(), 1),
    skips: parseList(data.skips).filter(isValidDay),
    paused: Boolean(data.paused),
  };
}

const serializePlan = (plan) =>
  plan && { ...plan, id: assortment[plan.kind].id };

export function useSavedPlan() {
  return useLocalStorage("yolkfolk.plan.v1", {
    parse: parsePlan,
    serialize: serializePlan,
  });
}
