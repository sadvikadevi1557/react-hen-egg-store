// The types that several parts of the app share. Types that only one file
// needs are declared in that file.

// ---- Products ----

// A shell is identified by its position in `shells` (data/products.ts).
export type ShellKind = number;
export type ShellColors = [light: string, middle: string, dark: string];

export type CartonSize = 6 | 12 | 24;

// How many cartons of each size, for example { 6: 1, 12: 0, 24: 2 }.
export type CartonCounts = Record<CartonSize, number>;

// A carton from the catalog. Prices are in cents.
export interface Product {
  id: string;
  baseId: string; // The id of its variety, which all sizes share.
  name: string;
  description: string;
  price: number;
  size: CartonSize;
  color: string;
  group?: string;
  shell?: ShellColors; // Only for cartons with a single shell color.
  pattern?: ShellKind[]; // Only for mixed cartons.
}

export interface Shell extends Product {
  shell: ShellColors;
}

// ---- Custom cartons ----

// One entry per spot: a shell, or null when the spot is empty.
export type Tray = (ShellKind | null)[];

export interface DesignOptions {
  label: string;
  message: string;
  wrap: number; // Position in `wraps` (data/cartonDesign.ts).
  sticker: number; // Position in `stickers` (data/cartonDesign.ts).
}

export interface CartonDesign extends DesignOptions {
  slots: Tray;
}

// A design without empty spots. Only these can be saved or bought.
export interface CompleteDesign extends CartonDesign {
  slots: ShellKind[];
}

// ---- Cart ----

export interface CustomBox {
  id: string;
  name: string;
  description: string;
  price: number;
  size: CartonSize;
  counts: number[]; // How many eggs of each shell.
  design?: CompleteDesign;
}

export interface DesignedBox extends CustomBox {
  design: CompleteDesign;
}

// Only custom boxes have `counts`, which tells the two apart.
export type CartItem = Product | CustomBox;

export interface CartLine {
  item: CartItem;
  qty: number;
}

// ---- Subscription plan ----

// The part of a plan that decides its price.
export interface PlanChoice {
  kind: number; // Position of the variety in `assortment` (data/products.ts).
  cartons: CartonCounts;
  frequency: number; // Position in `schedules` (utils/planning.ts).
}

// Days are "YYYY-MM-DD" strings.
export interface PlanDraft extends PlanChoice {
  start?: string;
}

export interface Plan extends PlanChoice {
  start: string;
  skips: string[];
  paused: boolean;
}

// ---- Recipes ----

export type Ingredient = [quantity: number, label: string, plural?: string];

export interface Recipe {
  id: string;
  name: string;
  minutes: number;
  level: string;
  eggs: number;
  ingredients: Ingredient[];
  steps: string[];
}

// One day of the breakfast week.
export interface Breakfast {
  id: string; // The id of the recipe.
  servings: number;
}

// One section asks the recipe finder to open a recipe.
export interface RecipeRequest {
  id: string;
}

// ---- Loaded data ----

// Data from localStorage or the network. Its fields can be missing or have
// the wrong type, so TypeScript makes us check each one before using it.
export type Unchecked<T> = { [Field in keyof T]?: unknown };
