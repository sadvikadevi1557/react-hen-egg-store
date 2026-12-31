// These accept `unknown`, so they can also check data from localStorage.
export function isWholeNumber(
  value: unknown,
  min: number,
  max = Number.MAX_SAFE_INTEGER,
): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  );
}

// Is the value the position of an item in the list?
export const isIndexOf = (list: unknown[], value: unknown): value is number =>
  isWholeNumber(value, 0, list.length - 1);
