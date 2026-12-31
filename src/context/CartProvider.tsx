import { type ReactNode, useEffect, useReducer, useState } from "react";
import CartDialog from "../components/cart/CartDialog";
import Toast from "../components/common/Toast";
import { CARTON_SIZES } from "../data/products";
import type {
  CartItem,
  CartLine,
  CartonCounts,
  CustomBox,
  Unchecked,
} from "../types";
import { boxSummary } from "../utils/box";
import {
  type CartAction,
  type CartTotals,
  cartReducer,
  totals,
} from "../utils/cart";
import { createDesignItem } from "../utils/cartonDesign";
import { catalog } from "../utils/catalog";
import { money } from "../utils/format";
import { getCarton } from "../utils/planning";
import { loadJson, saveJson } from "../utils/storage";
import { CartContext, type CartContextValue } from "./CartContext";

const STORAGE_KEY = "yolkfolk.cart.v1";
const NOTICE_MS = 2400;

// Only ids and box contents are saved. Names and prices always come from the
// current catalog, so an old cart can never bring back an old price.
interface SavedLine extends Pick<CustomBox, "id" | "design"> {
  counts?: number[]; // Only for custom boxes.
  qty: number;
}

function rebuildItem({
  id,
  counts,
  design,
}: Unchecked<SavedLine>): CartItem | null | undefined {
  if (design) return createDesignItem(design);
  if (Array.isArray(counts)) {
    const size = counts.reduce((sum: number, n: number) => sum + n, 0);
    return boxSummary(size, counts).item;
  }
  return catalog.find((product) => product.id === id);
}

function restoreCart(): CartLine[] {
  try {
    const savedLines = (loadJson(STORAGE_KEY) ?? []) as Unchecked<SavedLine>[];
    return savedLines.flatMap((saved) => {
      const { id, qty } = saved;
      if (typeof qty !== "number" || !Number.isSafeInteger(qty) || qty < 1)
        return [];
      const item = rebuildItem(saved);
      return item && item.id === id ? [{ item, qty }] : [];
    });
  } catch {
    return [];
  }
}

function saveCart(lines: CartLine[]) {
  const savedLines = lines.map(({ item, qty }): SavedLine => {
    if (!("counts" in item)) return { id: item.id, qty };
    return { id: item.id, counts: item.counts, design: item.design, qty };
  });
  saveJson(STORAGE_KEY, savedLines);
}

function getActionItem(action: CartAction, lines: CartLine[]) {
  switch (action.type) {
    case "add":
      return action.item;
    case "restore":
      return action.line.item;
    case "decrease":
    case "remove":
      return lines.find((line) => line.item.id === action.id)?.item;
    case "clear":
      return null;
  }
}

function describeAction(action: CartAction, lines: CartLine[]) {
  const item = getActionItem(action, lines);
  if (!item) return "Cart cleared";
  return item.name + (action.type === "add" ? " added" : " · cart updated");
}

function describeTotals({ count, eggs, cents }: CartTotals) {
  const cartons = count === 1 ? " carton, " : " cartons, ";
  return count + cartons + eggs + " eggs. Total " + money(cents);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, updateLines] = useReducer(cartReducer, [], restoreCart);
  const [notice, setNotice] = useState<CartContextValue["notice"]>(null);
  const [isOpen, setIsOpen] = useState(false);
  const summary = totals(lines);
  const status = describeTotals(summary);

  useEffect(() => saveCart(lines), [lines]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  function dispatch(action: CartAction) {
    updateLines(action);
    // A new object restarts the timer even when the text is the same.
    setNotice({ text: describeAction(action, lines) });
  }

  function addCartons(cartons: CartonCounts, kind: number) {
    for (const size of CARTON_SIZES) {
      for (let n = 0; n < cartons[size]; n++)
        dispatch({ type: "add", item: getCarton(size, kind) });
    }
  }

  const cart: CartContextValue = {
    lines,
    ...summary,
    status,
    notice,
    dispatch,
    addCartons,
    openCart: () => setIsOpen(true),
  };
  return (
    <CartContext.Provider value={cart}>
      {children}
      {!isOpen && <Toast />}
      <span className="sr" role="status">
        {status}
      </span>
      {isOpen && <CartDialog onClose={() => setIsOpen(false)} />}
    </CartContext.Provider>
  );
}
