import type { DesignOptions, ShellKind } from "../types.ts";
import { SHELL, type ShellName } from "./products.ts";

const mix = (...names: ShellName[]) => names.map((name) => SHELL[name]);

export const wraps = [
  { name: "Natural Kraft", color: "#d9a46b" },
  { name: "Meadow Green", color: "#9bb69a" },
  { name: "Sunshine Yellow", color: "#ffca45" },
  { name: "Blush Pink", color: "#f3b6ad" },
  { name: "Midnight Green", color: "#194e3e" },
];
export const stickers = [
  { name: "Sun", symbol: "☀" },
  { name: "Heart", symbol: "♥" },
  { name: "Flower", symbol: "✿" },
  { name: "Star", symbol: "★" },
];

// `wrap` and `sticker` are positions in the lists above.
export const blankDesign: DesignOptions = {
  label: "",
  message: "",
  wrap: 0,
  sticker: 0,
};

export const LABEL_MAX_LENGTH = 32;
export const MESSAGE_MAX_LENGTH = 64;

// A preset without a pattern picks random shells.
export const presets: Record<string, ShellKind[] | null> = {
  Rainbow: mix("white", "blush", "blue", "mint", "olive", "cocoa"),
  Pastel: mix("blush", "mint", "blue", "white"),
  Earthy: mix("brown", "olive", "cocoa"),
  "Equal mix": mix("brown", "white", "blue"),
  Budget: mix("white"),
  "Surprise me": null,
};

type Packaging = Pick<DesignOptions, "wrap" | "sticker">;

// How seasonal cartons look in the 3D preview.
export const seasonalDesigns: Partial<Record<string, Packaging>> = {
  spring: { wrap: 1, sticker: 2 },
  summer: { wrap: 2, sticker: 0 },
  autumn: { wrap: 0, sticker: 0 },
  winter: { wrap: 4, sticker: 3 },
  valentine: { wrap: 3, sticker: 1 },
  easter: { wrap: 3, sticker: 2 },
};
export const defaultProductDesign: Packaging = { wrap: 1, sticker: 0 };
