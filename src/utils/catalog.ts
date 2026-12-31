import { assortment, DOZEN, shells } from "../data/products.ts";
import type { CartonSize, Product, ShellKind } from "../types.ts";

export function getVarietyById(id: string): Product {
  const variety = assortment.find((option) => option.id === id);
  if (!variety) throw new Error("Unknown variety: " + id);
  return variety;
}

// Returns the dozen-size variety that any catalog item was made from.
export const getVariety = (item: Product) => getVarietyById(item.baseId);

// Returns the six shell numbers that repeat across the carton.
export function getShellPattern(item: Product): ShellKind[] {
  const variety = getVariety(item);
  if (variety.pattern) return variety.pattern;
  return Array(6).fill(shells.findIndex((shell) => shell.id === variety.id));
}

// Describes the contents, for example "4 brown · 2 white".
export function describeContents(item: Product) {
  const pattern = getShellPattern(item);
  const repeats = item.size / pattern.length;
  return shells
    .map((shell, index) => {
      const count = pattern.filter((kind) => kind === index).length * repeats;
      return count ? count + " " + shell.id : null;
    })
    .filter(Boolean)
    .join(" · ");
}

export function getCategory(item: Product) {
  return item.group ?? (item.shell ? "Single color" : "Signature");
}

function resize(variety: Product, size: CartonSize): Product {
  if (size === DOZEN) return variety;
  return {
    ...variety,
    size,
    id: variety.id + "-" + size,
    name: variety.name + " · " + size,
    price: Math.round((variety.price * size) / DOZEN),
    // The dozen descriptions mention "a dozen", which is wrong for other sizes.
    description:
      variety.id === "mixed"
        ? "Equal parts brown, white and blue."
        : variety.description.replace(
            /\. A (single-color|classic) dozen.*/,
            ".",
          ),
  };
}

// Every variety in every size. Dozens come first.
const catalogSizes: CartonSize[] = [12, 6, 24];
export const catalog = catalogSizes.flatMap((size) =>
  assortment.map((variety) => resize(variety, size)),
);

export function getSizeVariant(item: Product, size: CartonSize): Product {
  const variant = catalog.find(
    (product) => product.baseId === item.baseId && product.size === size,
  );
  if (!variant) throw new Error(`No ${size}-egg carton of ${item.baseId}`);
  return variant;
}
