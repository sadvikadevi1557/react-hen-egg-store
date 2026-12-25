import {
  COLORFUL_MIX,
  priceRanges,
  sizeByHousehold,
  varietiesByPurpose,
} from "../data/quiz.js";
import { catalog, getShellPattern } from "./catalog.js";

// Color matters most (up to 8 points), then cooking style (4 points). Each
// egg away from the ideal carton size costs half a point.
function scoreCarton(item, { household, purpose, color }) {
  const pattern = getShellPattern(item);
  const matchingEggs =
    color === COLORFUL_MIX
      ? new Set(pattern).size
      : pattern.filter((kind) => kind === color).length;
  const colorScore = 8 * (matchingEggs / pattern.length);
  const purposeScore = varietiesByPurpose[purpose].includes(item.baseId)
    ? 4
    : 0;
  const sizePenalty = Math.abs(item.size - sizeByHousehold[household]) / 2;
  return colorScore + purposeScore - sizePenalty;
}

export function recommendCarton([household, purpose, color, budget]) {
  const { min, max } = priceRanges[budget];
  const answers = { household, purpose, color };
  return catalog
    .filter((item) => item.price >= min && item.price <= max)
    .sort((a, b) => scoreCarton(b, answers) - scoreCarton(a, answers))[0];
}
