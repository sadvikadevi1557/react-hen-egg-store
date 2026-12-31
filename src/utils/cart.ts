import type { CartItem, CartLine } from "../types.ts";

export type CartAction =
  | { type: "add"; item: CartItem }
  | { type: "decrease"; id: string }
  | { type: "remove"; id: string }
  | { type: "restore"; line: CartLine }
  | { type: "clear" };

export interface CartTotals {
  count: number; // Cartons, not eggs.
  cents: number;
  eggs: number;
}

// Lines are matched by item id.
function changeQty(lines: CartLine[], id: string, amount: number): CartLine[] {
  return lines.map((line) =>
    line.item.id === id ? { ...line, qty: line.qty + amount } : line,
  );
}
function addLine(lines: CartLine[], newLine: CartLine): CartLine[] {
  const { id } = newLine.item;
  return lines.some((line) => line.item.id === id)
    ? changeQty(lines, id, newLine.qty)
    : [...lines, newLine];
}

export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "add":
      return addLine(lines, { item: action.item, qty: 1 });
    case "decrease":
      return changeQty(lines, action.id, -1).filter((line) => line.qty > 0);
    case "remove":
      return lines.filter((line) => line.item.id !== action.id);
    case "restore": // Undo a removed line.
      return addLine(lines, action.line);
    case "clear":
      return [];
    default:
      throw new Error("Unknown cart action");
  }
}

export function totals(lines: CartLine[]): CartTotals {
  return lines.reduce(
    (sum, { item, qty }) => ({
      count: sum.count + qty,
      cents: sum.cents + qty * item.price,
      eggs: sum.eggs + qty * item.size,
    }),
    { count: 0, cents: 0, eggs: 0 },
  );
}
