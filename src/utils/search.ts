import { assortment } from "../data/products.ts";
import type { CartonSize, Product } from "../types.ts";
import {
  catalog,
  describeContents,
  getCategory,
  getSizeVariant,
  getVariety,
} from "./catalog.ts";

// The values of the shop controls. They are strings, as in a form.
export interface ShopFilterValues {
  size: string;
  query: string;
  sort: string;
  budget: string;
  color: string;
  group: string;
}

type SearchOptions = Partial<
  Omit<ShopFilterValues, "budget"> & { budget: number }
>;

// The size that was picked on each card, by variety id.
export type ChosenSizes = Partial<Record<string, CartonSize>>;

export interface ShopCard {
  item: Product;
  sizes: CartonSize[];
}

interface CardOptions {
  filters: ShopFilterValues;
  chosenSizes?: ChosenSizes;
  favoriteIds?: string[];
  onlyFavorites?: boolean;
}

type Sorter = (a: Product, b: Product) => number;

const sorters: Partial<Record<string, Sorter>> = {
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

function searchableText(item: Product) {
  return [
    item.name,
    item.id,
    item.description,
    getCategory(item),
    describeContents(item),
    item.size + " hen eggs",
    item.size === 12 ? "dozen" : "",
  ]
    .join(" ")
    .toLowerCase();
}

export function searchProducts({
  size = "12",
  query = "",
  color = "all",
  group = "all",
  sort = "featured",
  budget = Infinity,
}: SearchOptions = {}): Product[] {
  const words = query.toLowerCase().trim().split(/\s+/);
  const matches = catalog.filter((item) => {
    const itemColor = item.shell ? item.baseId : "mixed";
    const text = searchableText(item);
    return (
      (size === "all" || Number(size) === item.size) &&
      (group === "all" || getCategory(item) === group) &&
      (color === "all" || color === itemColor) &&
      item.price <= budget &&
      words.every((word) => text.includes(word))
    );
  });
  const sorter = sorters[sort];
  return sorter ? matches.sort(sorter) : matches;
}

// The shop shows one card per variety. Each result has the carton to show and
// the sizes that pass the filters.
export function findShopCards({
  filters,
  chosenSizes = {},
  favoriteIds = [],
  onlyFavorites = false,
}: CardOptions): ShopCard[] {
  const candidates = searchProducts({
    ...filters,
    size: "all",
    budget: Number(filters.budget) || Infinity,
  });

  const sizesByVariety = new Map<Product, CartonSize[]>();
  for (const item of candidates) {
    if (onlyFavorites && !favoriteIds.includes(item.baseId)) continue;
    const variety = getVariety(item);
    const sizes = sizesByVariety.get(variety) ?? [];
    sizesByVariety.set(variety, [...sizes, item.size]);
  }

  const cards: ShopCard[] = [];
  for (const [variety, sizes] of sizesByVariety) {
    const size =
      sizes.find((option) => option === chosenSizes[variety.id]) ??
      sizes.find((option) => option === Number(filters.size)) ??
      (filters.size === "all" ? sizes[0] : null);
    if (size) cards.push({ item: getSizeVariant(variety, size), sizes });
  }

  // Sort again, because a card can show a different size than the one that
  // was sorted above. Name order is already correct.
  const position = (card: ShopCard) =>
    assortment.indexOf(getVariety(card.item));
  if (filters.sort === "featured")
    cards.sort((a, b) => position(a) - position(b));
  const sorter = sorters[filters.sort];
  if (sorter && filters.sort !== "name")
    cards.sort((a, b) => sorter(a.item, b.item));
  return cards;
}
