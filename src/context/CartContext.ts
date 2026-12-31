import { createContext, useContext } from "react";
import type { CartLine, CartonCounts } from "../types";
import type { CartAction, CartTotals } from "../utils/cart";

export interface CartContextValue extends CartTotals {
  lines: CartLine[];
  notice: { text: string } | null;
  dispatch: (action: CartAction) => void;
  // Adds the cartons and opens the cart.
  addCartons: (cartons: CartonCounts, kind: number) => void;
  openCart: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("CartProvider is required");
  return cart;
}
