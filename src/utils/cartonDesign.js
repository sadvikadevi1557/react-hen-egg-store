import {
  defaultProductDesign,
  LABEL_MAX_LENGTH,
  MESSAGE_MAX_LENGTH,
  presets,
  seasonalDesigns,
  stickers,
  wraps,
} from "../data/cartonDesign.js";
import { CARTON_SIZES, shells } from "../data/products.js";
import { boxSummary } from "./box.js";
import { getShellPattern, getVariety } from "./catalog.js";

// A tray is an array with one entry per spot: a shell number, or null if empty.
export const emptyTray = (size) => Array(size).fill(null);

export function countShells(tray) {
  return shells.map((_, kind) => tray.filter((egg) => egg === kind).length);
}

export function fillFromPreset(size, name) {
  const pattern = presets[name];
  return Array.from({ length: size }, (_, i) =>
    pattern
      ? pattern[i % pattern.length]
      : Math.floor(Math.random() * shells.length),
  );
}

// Puts a new egg in an empty spot, or swaps two spots when `source` is given.
// Returns the same tray when a new egg is dropped on a filled spot.
export function placeEgg(tray, target, kind, source = null) {
  const isNewEgg = source === null;
  if (isNewEgg && tray[target] !== null) return tray;
  const next = [...tray];
  if (!isNewEgg) next[source] = tray[target];
  next[target] = kind;
  return next;
}

const isText = (value, maxLength) =>
  typeof value === "string" && value.length <= maxLength;
const isIndexOf = (list, value) =>
  Number.isInteger(value) && Boolean(list[value]);

function isCompleteDesign(design) {
  return Boolean(
    design &&
    Array.isArray(design.slots) &&
    CARTON_SIZES.includes(design.slots.length) &&
    design.slots.every((kind) => isIndexOf(shells, kind)) &&
    isIndexOf(wraps, design.wrap) &&
    isIndexOf(stickers, design.sticker) &&
    isText(design.label, LABEL_MAX_LENGTH) &&
    isText(design.message, MESSAGE_MAX_LENGTH),
  );
}

// Turns a finished design into a cart item. Returns null if it is incomplete.
export function createDesignItem(design) {
  if (!isCompleteDesign(design)) return null;
  const { slots, label, message, wrap, sticker } = design;
  const { item } = boxSummary(slots.length, countShells(slots));
  const cleanDesign = {
    slots,
    label: label.trim(),
    message: message.trim(),
    wrap,
    sticker,
  };
  return {
    ...item,
    id: "design-" + JSON.stringify(cleanDesign),
    name: cleanDesign.label || item.name,
    design: cleanDesign,
  };
}

// Gives a catalog product a design, so it can be shown in the 3D preview.
export function getProductDesign(product) {
  const variety = getVariety(product);
  const pattern = getShellPattern(product);
  return {
    ...(seasonalDesigns[variety.id] ?? defaultProductDesign),
    label: variety.name,
    message: product.group ?? "Farm collection",
    slots: Array.from(
      { length: product.size },
      (_, i) => pattern[i % pattern.length],
    ),
  };
}
