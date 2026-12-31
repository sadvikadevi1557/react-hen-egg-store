import { SHELL } from "./products.ts";

const { brown, white, blue } = SHELL;

// The three scenes of the story, in order.
export const scenes = [
  {
    name: "Nest",
    label: "From the nest",
    title: "Good mornings",
    subtitle: "start here.",
    description:
      "Meet Henrietta, the hen behind our morning ritual. Follow her speckled egg from the nest to your breakfast table.",
    action: { label: "Explore our eggs", href: "#shop" },
    nextLabel: "To the bowl ↓",
  },
  {
    name: "Bowl",
    label: "Meet the collection",
    title: "Different shells.",
    subtitle: "Your perfect mix.",
    description:
      "Pick your shell colors to preview a dozen. Tap an egg in the bowl to meet its variety.",
    action: { label: "Build this box", href: "#builder" },
    nextLabel: "To the pan ↓",
  },
  {
    name: "Pan",
    label: "From farm to fork",
    title: "Crack a little",
    subtitle: "happiness.",
    description:
      "A buttery fold or a golden yolk? Pick your breakfast and we’ll show you how to make it.",
    action: { label: "View recipe", href: "#recipes" },
    nextLabel: "Replay ↻",
  },
];
export const NEST = 0;
export const BOWL = 1;
export const PAN = 2;

export interface Dish {
  id: string;
  label: string;
  recipe: string;
  minutes: number;
}

export const dishes: Dish[] = [
  { id: "omelette", label: "Omelette", recipe: "Garden omelette", minutes: 12 },
  { id: "sunny", label: "Sunny-side up", recipe: "Sunny-side up", minutes: 8 },
  { id: "toast", label: "Egg toast", recipe: "Boiled egg toast", minutes: 18 },
  { id: "boiled", label: "Boiled", recipe: "Chive boiled eggs", minutes: 15 },
];

// The eggs in the bowl, in illustration coordinates. `color` picks one of the
// chosen shell colors. The last egg is the one Henrietta lays, which the story
// draws and moves on its own.
export const bowlEggs = [
  { x: 279, y: 361, angle: 33, color: 0 },
  { x: 395, y: 366, angle: 70, color: 1 },
  { x: 215, y: 284, angle: -32, color: 1 },
  { x: 465, y: 279, angle: 28, color: 0 },
  { x: 278, y: 233, angle: -8, color: 2 },
  { x: 401, y: 238, angle: 20, color: 2 },
  { x: 340, y: 269, angle: 0, color: 0 },
];
export const FALLING_EGG = bowlEggs.length - 1;

export const storyShells = [brown, white, blue];
export const colorMixes = [
  [brown, white],
  [brown, blue],
  [white, blue],
  [brown, white, blue],
];
