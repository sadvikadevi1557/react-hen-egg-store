import { products, shells, catalog, composition, category } from "./store.js";

export const varieties = products.filter((product) => product.shell);
export const capacities = [6, 12, 24];

export function searchProducts({
  size = "12",
  query = "",
  color = "all",
  group = "all",
  sort = "featured",
  budget = Infinity,
} = {}) {
  const words = query.toLowerCase().trim().split(/\s+/);
  const matches = catalog.filter((item) => {
    const text = [item.name, item.id, item.description, category(item), composition(item), (item.size ?? 12) + " hen eggs", item.size ? "" : "dozen"]
      .join(" ")
      .toLowerCase();
    return (
      (size === "all" || Number(size) === (item.size ?? 12)) &&
      (group === "all" || category(item) === group) &&
      (color === "all" || color === (item.shell ? item.baseId ?? item.id : "mixed")) &&
      item.price <= budget &&
      words.every((word) => text.includes(word))
    );
  });
  if (sort === "low") matches.sort((a, b) => a.price - b.price);
  if (sort === "high") matches.sort((a, b) => b.price - a.price);
  if (sort === "name") matches.sort((a, b) => a.name.localeCompare(b.name));
  return matches;
}

// Round once per box, so a dozen of one color costs the catalog price.
export function boxSummary(size, counts) {
  if (
    !capacities.includes(size) ||
    ![varieties.length,shells.length].includes(counts.length) ||
    counts.some((n) => !Number.isInteger(n) || n < 0)
  )
    throw new RangeError("Invalid box");
  const filled = counts.reduce((sum, n) => sum + n, 0);
  if (filled > size) throw new RangeError("Box is over capacity");
  const price = Math.round(
    counts.reduce((sum, n, i) => sum + n * shells[i].price, 0) / 12,
  );
  const description = counts
    .map((n, i) => (n ? n + " " + shells[i].id : ""))
    .filter(Boolean)
    .join(" · ");
  return {
    filled,
    price,
    item:
      filled === size
        ? {
            id: "box-" + counts.join("-"),
            name: "Custom box of " + size,
            price,
            description,
            size,
            counts: [...counts],
          }
        : null,
  };
}

export function cartReducer(lines, action) {
  switch (action.type) {
    case "clear":
      return [];
    case "restore":
      return lines.some(line => line.item.id === action.line.item.id)
        ? lines.map(line => line.item.id === action.line.item.id
          ? {...line, qty:line.qty + action.line.qty} : line)
        : [...lines, action.line];
    case "remove":
      return lines.filter((line) => line.item.id !== action.id);
    case "add": {
      const exists = lines.some((line) => line.item.id === action.item.id);
      if (!exists) return [...lines, { item: action.item, qty: 1 }];
      return lines.map((line) =>
        line.item.id === action.item.id ? { ...line, qty: line.qty + 1 } : line,
      );
    }
    case "decrease":
      return lines
        .map((line) =>
          line.item.id === action.id ? { ...line, qty: line.qty - 1 } : line,
        )
        .filter((line) => line.qty > 0);
    default:
      throw new Error("Unknown cart action");
  }
}
export function totals(lines) {
  return lines.reduce(
    (sum, { item, qty }) => ({
      count: sum.count + qty,
      cents: sum.cents + qty * item.price,
      eggs: sum.eggs + qty * (item.size ?? 12),
    }),
    { count: 0, cents: 0, eggs: 0 },
  );
}

export const slots = [
  "Morning (8–10 am)",
  "Midday (12–2 pm)",
  "Evening (4–6 pm)",
];
export function validate(values) {
  const errors = {};
  if (values.name.trim().length < 2)
    errors.name = "Enter at least two characters for the pickup name.";
  if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(values.email.trim()))
    errors.email = "Use an email like robin@example.com.";
  if (!slots.includes(values.slot)) errors.slot = "Choose a pickup window.";
  return errors;
}
