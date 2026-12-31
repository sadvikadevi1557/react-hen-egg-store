import { createContext, useContext } from "react";
import type { CartLine, CartonCounts } from "../types";
import type { CartAction, CartTotals } from "../utils/cart";

export interface CartContextValue extends CartTotals {
  lines: CartLine[];
  status: string; // The totals as a sentence, for screen readers.
  notice: { text: string } | null;
  dispatch: (action: CartAction) => void;
  addCartons: (cartons: CartonCounts, kind: number) => void;
  openCart: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("CartProvider is required");
  return cart;
}
