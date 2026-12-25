import { assortment } from "../data/products.js";
import {
  catalog,
  describeContents,
  getCategory,
  getSizeVariant,
  getVariety,
} from "./catalog.js";

const sorters = {
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

function searchableText(item) {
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
} = {}) {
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
  return sorters[sort] ? matches.sort(sorters[sort]) : matches;
}

// The shop shows one card per variety. Each result has the carton to show and
// the sizes that pass the filters. `chosenSizes` holds the size picked on a card.
export function findShopCards({
  filters,
  chosenSizes = {},
  favoriteIds = [],
  onlyFavorites = false,
}) {
  const candidates = searchProducts({
    ...filters,
    size: "all",
    budget: Number(filters.budget) || Infinity,
  });

  const sizesByVariety = new Map();
  for (const item of candidates) {
    if (onlyFavorites && !favoriteIds.includes(item.baseId)) continue;
    const variety = getVariety(item);
    const sizes = sizesByVariety.get(variety) ?? [];
    sizesByVariety.set(variety, [...sizes, item.size]);
  }

  const cards = [];
  for (const [variety, sizes] of sizesByVariety) {
    const wanted = [chosenSizes[variety.id], Number(filters.size)];
    const size =
      wanted.find((option) => sizes.includes(option)) ??
      (filters.size === "all" ? sizes[0] : null);
    if (size) cards.push({ item: getSizeVariant(variety, size), sizes });
  }

  // Sort again, because a card can show a different size than the one that
  // was sorted above. Name order is already correct.
  const position = (card) => assortment.indexOf(getVariety(card.item));
  if (filters.sort === "featured")
    cards.sort((a, b) => position(a) - position(b));
  if (filters.sort === "low" || filters.sort === "high")
    cards.sort((a, b) => sorters[filters.sort](a.item, b.item));
  return cards;
}
