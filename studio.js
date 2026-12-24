import { shells, catalog, shellPattern } from "./store.js";
import { capacities, boxSummary } from "./commerce.js";

export const wraps = [
  ["Natural Kraft", "#d9a46b"],
  ["Meadow Green", "#9bb69a"],
  ["Sunshine Yellow", "#ffca45"],
  ["Blush Pink", "#f3b6ad"],
  ["Midnight Green", "#194e3e"],
];
export const stamps = ["Sun", "Heart", "Flower", "Star"];
export const blank = { label: "", message: "", wrap: 0, sticker: 0 };
export const presets = {
  Rainbow: [1, 5, 2, 6, 3, 4],
  Pastel: [5, 6, 2, 1],
  Earthy: [0, 3, 4],
  "Equal mix": [0, 1, 2],
  Budget: [1],
  "Surprise me": null,
};
export function fillMix(size, name) {
  const pattern = presets[name];
  return Array.from({ length: size }, (_, i) =>
    pattern
      ? pattern[i % pattern.length]
      : Math.floor(Math.random() * shells.length),
  );
}
export function place(slots, target, kind, source = null) {
  const next = slots.slice();
  if (source === null && next[target] !== null) return slots;
  if (source !== null) next[source] = slots[target];
  next[target] = kind;
  return next;
}
export function designItem(design) {
  if (!design) return null;
  const { slots, label, message, wrap, sticker } = design;
  if (
    !Array.isArray(slots) ||
    !capacities.includes(slots.length) ||
    !slots.every((k) => Number.isInteger(k) && shells[k]) ||
    !Number.isInteger(wrap) ||
    !wraps[wrap] ||
    !Number.isInteger(sticker) ||
    !stamps[sticker] ||
    typeof label !== "string" ||
    label.length > 32 ||
    typeof message !== "string" ||
    message.length > 64
  )
    return null;
  const counts = shells.map((_, k) => slots.filter((v) => v === k).length);
  const { item } = boxSummary(slots.length, counts);
  const clean = {
    slots,
    label: label.trim(),
    message: message.trim(),
    wrap,
    sticker,
  };
  return {
    ...item,
    id: "design-" + JSON.stringify(clean),
    name: clean.label || item.name,
    design: clean,
  };
}

export function recommend([household, purpose, color, budget]) {
  const preferred = [6, 12, 12, 24][household];
  const favorites = [
    ["breakfast", "brunch", "weekend"],
    ["bakers", "white"],
    ["family", "brown", "mixed"],
    ["discovery", "rainbow", "pastel"],
  ][purpose];
  const [min, max] = [
    [0, 499],
    [500, 800],
    [801, 1200],
    [0, Infinity],
  ][budget];
  function score(item) {
    const pattern = shellPattern(item);
    const match =
      color === 7
        ? new Set(pattern).size / 6
        : pattern.filter((k) => k === color).length / 6;
    const size = item.size ?? 12;
    return (
      8 * match +
      (favorites.includes(item.baseId ?? item.id) ? 4 : 0) -
      Math.abs(size - preferred) / 2
    );
  }
  return catalog
    .filter((item) => item.price >= min && item.price <= max)
    .sort((a, b) => score(b) - score(a))[0];
}
