import { capacities, varieties, boxSummary } from "./commerce.js";

export const schedules = [
  { name: "Weekly", deliveries: 52, discount: 10 },
  { name: "Every two weeks", deliveries: 26, discount: 8 },
  { name: "Monthly", deliveries: 12, discount: 5 },
];

export function cartonMix(needed) {
  if (!Number.isInteger(needed) || needed < 0)
    throw new RangeError("Expected a whole egg count");
  let remaining = Math.ceil(needed / 6) * 6;
  const cartons = {};
  for (const size of [...capacities].reverse()) {
    cartons[size] = Math.floor(remaining / size);
    remaining %= size;
  }
  return cartons;
}

export function priceBox(size, kind) {
  if (size === 12) return varieties[kind];
  return boxSummary(
    size,
    varieties.map((_, i) => (i === kind ? size : 0)),
  ).item;
}

export function quote({ kind, cartons, frequency }) {
  const { deliveries, discount } = schedules[frequency];
  let eggs = 0,
    subtotal = 0;
  const labels = [];
  for (const size of capacities) {
    const qty = cartons[size];
    if (!Number.isInteger(qty) || qty < 0)
      throw new RangeError("Invalid carton quantity");
    if (!qty) continue;
    labels.push(qty + " × " + size + " eggs");
    eggs += qty * size;
    subtotal += priceBox(size, kind).price * qty;
  }
  const savings = Math.round((subtotal * discount) / 100);
  const delivery = subtotal - savings;
  const average = (cents) => Math.round((cents * deliveries) / 12);
  return {
    eggs,
    subtotal,
    savings,
    delivery,
    monthly: average(delivery),
    regular: average(subtotal),
    label: labels.join(" · "),
  };
}

export function consumption(people, perPerson, kind) {
  if (
    !Number.isInteger(people) ||
    people < 1 ||
    people > 12 ||
    !Number.isInteger(perPerson) ||
    perPerson < 1 ||
    perPerson > 14
  )
    return null;
  const weekly = people * perPerson;
  const plan = { kind, frequency: 0, cartons: cartonMix(weekly) };
  return { weekly, plan, ...quote(plan) };
}


export function scaledIngredients(recipe, servings) {
  return [[recipe.eggs, "hen egg", "hen eggs"], ...recipe.ingredients].map(
    ([quantity, label, plural]) => {
      const n = quantity * servings;
      return n + " " + (n === 1 ? label : (plural ?? label));
    },
  );
}
