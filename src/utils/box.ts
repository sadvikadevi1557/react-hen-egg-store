import { isCartonSize, products, shells } from "../data/products.ts";
import type { CustomBox } from "../types.ts";

interface BoxSummary {
  filled: number;
  price: number;
  item: CustomBox | null; // null until the box is full.
}

// Boxes saved by the first version only knew the three original shells.
const originalShellCount = products.filter((product) => product.shell).length;

// `counts` holds how many eggs of each shell are in the box. The price is
// rounded once per box, so a dozen of one color costs the catalog price.
export function boxSummary(size: number, counts: number[]): BoxSummary {
  const validLength =
    counts.length === shells.length || counts.length === originalShellCount;
  const validCounts = counts.every((n) => Number.isInteger(n) && n >= 0);
  if (!isCartonSize(size) || !validLength || !validCounts)
    throw new RangeError("Invalid box");

  const filled = counts.reduce((sum, n) => sum + n, 0);
  if (filled > size) throw new RangeError("Box is over capacity");

  const price = Math.round(
    counts.reduce((sum, n, i) => sum + n * shells[i].price, 0) / 12,
  );
  if (filled < size) return { filled, price, item: null };

  const description = counts
    .map((n, i) => (n ? n + " " + shells[i].id : ""))
    .filter(Boolean)
    .join(" · ");
  return {
    filled,
    price,
    item: {
      id: "box-" + counts.join("-"),
      name: "Custom box of " + size,
      price,
      description,
      size,
      counts: [...counts],
    },
  };
}
