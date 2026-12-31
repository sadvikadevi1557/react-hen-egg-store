import type { CartonSize, Product, Shell, ShellColors } from "../types.ts";

// A shell is identified by its position in `shells` below. Saved cartons store
// these numbers, so new shells must be added to the end of the list.
export const SHELL = {
  brown: 0,
  white: 1,
  blue: 2,
  olive: 3,
  cocoa: 4,
  blush: 5,
  mint: 6,
};
export type ShellName = keyof typeof SHELL;

const pattern = (...names: ShellName[]) => names.map((name) => SHELL[name]);

export const DOZEN: CartonSize = 12;
export const CARTON_SIZES: CartonSize[] = [6, 12, 24];

export const isCartonSize = (size: number): size is CartonSize =>
  CARTON_SIZES.some((cartonSize) => cartonSize === size);

// Every variety is priced and sold as a dozen first. The catalog adds the
// 6 and 24 egg cartons, which point back to the variety through `baseId`.
type Variety = Omit<Product, "baseId" | "size">;
type ShellVariety = Variety & { shell: ShellColors };

function asDozens<T extends Variety>(varieties: T[]) {
  return varieties.map((variety) => ({
    ...variety,
    baseId: variety.id,
    size: DOZEN,
  }));
}

// Prices are in cents. `shell` lists the light, middle and dark shell colors.
const originalShells: Shell[] = asDozens<ShellVariety>([
  {
    id: "brown",
    name: "Chestnut Browns",
    description:
      "Warm brown shells with tiny chestnut freckles. A single-color dozen for breakfast scrambles or a weekend frittata.",
    price: 650,
    color: "#f3dfb9",
    shell: ["#ffddb1", "#c47640", "#6c301a"],
  },
  {
    id: "white",
    name: "Pearl Whites",
    description:
      "Smooth pearl white shells with a satin finish. A classic dozen for baking cakes and whipping up meringues.",
    price: 575,
    color: "#d6e5d2",
    shell: ["#ffffff", "#faf7ef", "#afa594"],
  },
  {
    id: "blue",
    name: "Meadow Blues",
    description:
      "Pale blue-green shells with delicate speckles. A colorful choice for a brunch table or a gift carton.",
    price: 825,
    color: "#f6e8bf",
    shell: ["#f3ffef", "#a9ccc7", "#537477"],
  },
]);

const farmhouseMix: Product[] = asDozens<Variety>([
  {
    id: "mixed",
    name: "Farmhouse Mix",
    description:
      "Four brown, four white and four blue hen eggs in one carton. An easy way to try our original shell colors.",
    price: 745,
    pattern: pattern("brown", "white", "blue", "brown", "white", "blue"),
    color: "#ecd8c4",
  },
]);
export const products: Product[] = [...originalShells, ...farmhouseMix];

const duos: Product[] = asDozens<Variety>([
  {
    id: "pearl-meadow",
    name: "Pearl & Meadow",
    pattern: pattern("white", "blue", "white", "blue", "white", "blue"),
    price: 700,
    color: "#d6e5eb",
    description:
      "Half Pearl Whites and half Meadow Blues. Smooth white shells paired with softly speckled blue eggs.",
  },
  {
    id: "brunch",
    name: "Brunch Duo",
    pattern: pattern("blue", "brown", "blue", "brown", "blue", "brown"),
    price: 750,
    color: "#f4d8b6",
    description:
      "Equal parts meadow blue and chestnut brown eggs for a weekend brunch.",
  },
  {
    id: "bakers",
    name: "Baker’s Pair",
    pattern: pattern("brown", "white", "brown", "white", "brown", "white"),
    price: 625,
    color: "#e2e3c6",
    description: "Half pearl white and half chestnut brown eggs for baking.",
  },
]);

// Colors that are sold on their own and in the box builder.
const extraShells: Shell[] = asDozens<ShellVariety>([
  {
    id: "olive",
    name: "Olive Greens",
    price: 895,
    color: "#ede6c4",
    shell: ["#ebefbb", "#9fa765", "#49552c"],
    description: "Mossy olive shells with a soft satin glow.",
  },
  {
    id: "cocoa",
    name: "Cocoa Browns",
    price: 925,
    color: "#f2d4bf",
    shell: ["#efbb92", "#874830", "#441e16"],
    description: "Deep chocolate shells dotted with fine freckles.",
  },
  {
    id: "blush",
    name: "Blush Creams",
    price: 725,
    color: "#efdcd7",
    shell: ["#fff6e7", "#edc1b1", "#b87666"],
    description: "Warm cream shells with a hint of rose.",
  },
  {
    id: "mint",
    name: "Sage & Mint",
    price: 850,
    color: "#d9e8db",
    shell: ["#fcfff1", "#b2d6b4", "#598467"],
    description: "Pale green shells with a cool mint finish.",
  },
]);
export const shells: Shell[] = [...originalShells, ...extraShells];

// `pattern` is a repeat of six eggs. Bigger cartons repeat it.
const collections: Product[] = asDozens<Variety>([
  {
    id: "rainbow",
    name: "Rainbow Harvest",
    group: "Signature",
    price: 865,
    color: "#ffe4a1",
    pattern: pattern("white", "blush", "blue", "mint", "olive", "cocoa"),
    description: "Six shades, from soft pearl to dark cocoa.",
  },
  {
    id: "pastel",
    name: "Pastel Meadow",
    group: "Signature",
    price: 795,
    color: "#e0dbee",
    pattern: pattern("blush", "white", "mint", "blue", "blush", "blue"),
    description: "A pastel palette of blush, pearl, mint and blue.",
  },
  {
    id: "breakfast",
    name: "Breakfast Box",
    group: "Everyday",
    price: 610,
    color: "#f5e1ab",
    pattern: pattern("white", "white", "brown", "white", "white", "brown"),
    description: "Four pearl whites and two browns in every six.",
  },
  {
    id: "weekend",
    name: "Weekend Brunch",
    group: "Everyday",
    price: 765,
    color: "#efcfb3",
    pattern: pattern("brown", "blue", "brown", "white", "blue", "blush"),
    description: "Brunch colors with a hint of blush.",
  },
  {
    id: "family",
    name: "Family Feast",
    group: "Everyday",
    price: 675,
    color: "#d9e3b9",
    pattern: pattern("brown", "brown", "white", "brown", "brown", "white"),
    description: "Chestnut browns with a third pearl white.",
  },
  {
    id: "discovery",
    name: "Discovery Box",
    group: "Everyday",
    price: 835,
    color: "#dfdfcd",
    pattern: pattern("brown", "cocoa", "olive", "blue", "blush", "white"),
    description: "A sampler of six shells for curious cooks.",
  },
  {
    id: "spring",
    name: "Spring Blossom",
    group: "Seasonal",
    price: 820,
    color: "#f5d6db",
    pattern: pattern("mint", "blush", "white", "mint", "blush", "white"),
    description: "A spring trio of mint, blush and white.",
  },
  {
    id: "summer",
    name: "Summer Sunrise",
    group: "Seasonal",
    price: 795,
    color: "#ffe3a3",
    pattern: pattern("brown", "blush", "white", "brown", "blush", "white"),
    description: "Honey brown, warm blush and white for sunny mornings.",
  },
  {
    id: "winter",
    name: "Christmas Breakfast",
    group: "Seasonal",
    price: 885,
    color: "#d1e4d7",
    pattern: pattern("olive", "white", "cocoa", "white", "olive", "cocoa"),
    description: "Olive, pearl and cocoa shells for a festive table.",
  },
  {
    id: "valentine",
    name: "Valentine’s Brunch",
    group: "Seasonal",
    price: 810,
    color: "#fad6da",
    pattern: pattern("blush", "white", "blush", "cocoa", "white", "blush"),
    description: "A blush pink mix with pearl and cocoa accents.",
  },
  {
    id: "easter",
    name: "Easter Rainbow",
    group: "Seasonal",
    price: 890,
    color: "#e8def6",
    pattern: pattern("mint", "white", "blush", "blue", "olive", "brown"),
    description: "Six spring shades for the Easter table.",
  },
  {
    id: "autumn",
    name: "Autumn Harvest",
    group: "Seasonal",
    price: 880,
    color: "#efc79d",
    pattern: pattern("brown", "olive", "cocoa", "brown", "olive", "cocoa"),
    description: "Chestnut, olive and cocoa in equal measure.",
  },
]);

export const assortment: Product[] = [
  ...products,
  ...duos,
  ...extraShells,
  ...collections,
];
