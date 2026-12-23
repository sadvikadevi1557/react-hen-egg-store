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

export const recipes = [
  {
    id: "omelette",
    name: "Garden omelette",
    minutes: 12,
    level: "Easy",
    eggs: 2,
    ingredients: [
      [1, "tsp butter"],
      [2, "tbsp grated cheddar"],
      [1, "tsp chopped chives"],
    ],
    steps: [
      "Whisk the eggs with the chives.",
      "Melt the butter in a skillet over medium heat. Pour in one portion and gently pull the edges toward the center.",
      "Scatter cheddar over the top. When the egg is set, fold and serve. Repeat for each portion.",
    ],
  },
  {
    id: "scramble",
    name: "Tomato scramble",
    minutes: 10,
    level: "Easy",
    eggs: 2,
    ingredients: [
      [1, "tsp olive oil"],
      [4, "cherry tomatoes"],
      [2, "basil leaves"],
    ],
    steps: [
      "Halve the tomatoes and soften them in the oil over medium heat.",
      "Turn down the heat. Beat the eggs, pour them in and gently stir until set.",
      "Tear the basil over the scramble and serve.",
    ],
  },
  {
    id: "toast",
    name: "Boiled egg toast",
    minutes: 18,
    level: "Easy",
    eggs: 1,
    ingredients: [
      [1, "slice of bread", "slices of bread"],
      [1, "tbsp Greek yogurt"],
      [1, "tsp chopped dill"],
    ],
    steps: [
      "Cover the eggs with water, bring to a boil and simmer until hard-boiled, about 10 minutes.",
      "Cool in cold water, peel and chop. Stir in the yogurt and dill.",
      "Toast the bread and spoon the egg mixture on top.",
    ],
  },
  {
    id: "frittata",
    name: "Spinach frittata",
    minutes: 30,
    level: "Medium",
    eggs: 3,
    ingredients: [
      [1, "tsp olive oil"],
      [1, "cup spinach", "cups spinach"],
      [2, "tbsp crumbled feta"],
    ],
    steps: [
      "Heat the oven to 180°C (350°F). Wilt the spinach in olive oil.",
      "Whisk the eggs and fold in the spinach and feta.",
      "Divide between lightly oiled small baking dishes. Bake for 18–22 minutes, until set in the center.",
    ],
  },
];

export function scaledIngredients(recipe, servings) {
  return [[recipe.eggs, "hen egg", "hen eggs"], ...recipe.ingredients].map(
    ([quantity, label, plural]) => {
      const n = quantity * servings;
      return n + " " + (n === 1 ? label : (plural ?? label));
    },
  );
}
