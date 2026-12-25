import { assortment, CARTON_SIZES, DOZEN, shells } from "../data/products.js";

// Returns the dozen-size variety that any catalog item was made from.
export function getVariety(item) {
  return assortment.find((variety) => variety.id === item.baseId);
}

// Returns the six shell numbers that repeat across the carton.
export function getShellPattern(item) {
  const variety = getVariety(item);
  if (variety.pattern) return variety.pattern;
  return Array(6).fill(shells.indexOf(variety));
}

// Describes the contents, for example "4 brown · 2 white".
export function describeContents(item) {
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

export function getCategory(item) {
  return item.group ?? (item.shell ? "Single color" : "Signature");
}

function resize(variety, size) {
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
export const catalog = [12, 6, 24].flatMap((size) =>
  assortment.map((variety) => resize(variety, size)),
);

export function getSizeVariant(item, size) {
  return catalog.find(
    (product) => product.baseId === item.baseId && product.size === size,
  );
}
