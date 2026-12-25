import { assortment, CARTON_SIZES } from "../data/products.js";
import { getSizeVariant } from "./catalog.js";

// A plan stores the position of its schedule in this list as `frequency`.
export const schedules = [
  { name: "Weekly", deliveries: 52, discount: 10 },
  { name: "Every two weeks", deliveries: 26, discount: 8 },
  { name: "Monthly", deliveries: 12, discount: 5 },
];

// The most cartons of one size in a plan.
export const MAX_CARTONS = 12;

// Returns how many cartons of each size cover the eggs needed, for example
// { 24: 1, 12: 0, 6: 1 } for 30 eggs. Largest first gives the fewest cartons.
export function splitIntoCartons(eggsNeeded) {
  if (!Number.isInteger(eggsNeeded) || eggsNeeded < 0)
    throw new RangeError("Expected a whole egg count");
  let remaining = Math.ceil(eggsNeeded / 6) * 6;
  const cartons = {};
  for (const size of [...CARTON_SIZES].reverse()) {
    cartons[size] = Math.floor(remaining / size);
    remaining %= size;
  }
  return cartons;
}

// `kind` is the position of the variety in the assortment.
export function getCarton(size, kind) {
  return getSizeVariant(assortment[kind], size);
}

export function priceQuote({ kind, cartons, frequency }) {
  const { deliveries, discount } = schedules[frequency];
  let eggs = 0;
  let subtotal = 0;
  const labels = [];
  for (const size of CARTON_SIZES) {
    const qty = cartons[size];
    if (!Number.isInteger(qty) || qty < 0)
      throw new RangeError("Invalid carton quantity");
    if (!qty) continue;
    labels.push(qty + " × " + size + " eggs");
    eggs += qty * size;
    subtotal += getCarton(size, kind).price * qty;
  }
  const savings = Math.round((subtotal * discount) / 100);
  const delivery = subtotal - savings;
  const monthlyAverage = (cents) => Math.round((cents * deliveries) / 12);
  return {
    eggs,
    subtotal,
    savings,
    delivery,
    monthly: monthlyAverage(delivery),
    regular: monthlyAverage(subtotal),
    label: labels.join(" · "),
  };
}

const isWholeNumber = (n, min, max) =>
  Number.isInteger(n) && n >= min && n <= max;

// Returns null when the inputs are not valid.
export function estimateConsumption(people, eggsPerPerson, kind) {
  if (!isWholeNumber(people, 1, 12) || !isWholeNumber(eggsPerPerson, 1, 14))
    return null;
  const weekly = people * eggsPerPerson;
  const plan = { kind, frequency: 0, cartons: splitIntoCartons(weekly) };
  return { weekly, plan, ...priceQuote(plan) };
}

// Each ingredient is [quantity, label, plural label]. The plural is optional.
export function scaleIngredients(recipe, servings) {
  const ingredients = [
    [recipe.eggs, "hen egg", "hen eggs"],
    ...recipe.ingredients,
  ];
  return ingredients.map(([quantity, label, plural = label]) => {
    const amount = quantity * servings;
    return amount + " " + (amount === 1 ? label : plural);
  });
}
