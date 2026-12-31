import type { CartonSize } from "../types.ts";
import { shells } from "./products.ts";

// Each answer is stored as the position of the chosen option.
export const questions = [
  {
    title: "Who’s at the table?",
    options: ["Just me", "Two people", "A family", "A larger household"],
  },
  {
    title: "What do you usually make?",
    options: ["Breakfast", "Baking", "Everyday meals", "A bit of everything"],
  },
  {
    title: "Which shell catches your eye?",
    options: [...shells.map((shell) => shell.name), "A colorful mix"],
  },
  {
    title: "What’s your budget per carton?",
    options: ["Under $5", "$5 to $8", "Over $8 to $12", "Any price"],
  },
];
export const COLOR_QUESTION = 2;
export const COLORFUL_MIX = shells.length;

// The lists below follow the order of the options above.
export const sizeByHousehold: CartonSize[] = [6, 12, 12, 24];
export const varietiesByPurpose = [
  ["breakfast", "brunch", "weekend"],
  ["bakers", "white"],
  ["family", "brown", "mixed"],
  ["discovery", "rainbow", "pastel"],
];
export const recipeByPurpose = [
  { id: "omelette", name: "Garden omelette" },
  { id: "frittata", name: "Spinach frittata" },
  { id: "scramble", name: "Tomato scramble" },
  { id: "toast", name: "Boiled egg toast" },
];
export const priceRanges = [
  { min: 0, max: 499 },
  { min: 500, max: 800 },
  { min: 801, max: 1200 },
  { min: 0, max: Infinity },
];
