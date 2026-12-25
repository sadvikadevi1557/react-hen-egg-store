import React, { useEffect, useReducer, useState } from "react";
import CartDialog from "../components/cart/CartDialog";
import Toast from "../components/common/Toast";
import { CARTON_SIZES } from "../data/products";
import { boxSummary } from "../utils/box";
import { cartReducer, totals } from "../utils/cart";
import { createDesignItem } from "../utils/cartonDesign";
import { catalog } from "../utils/catalog";
import { money } from "../utils/format";
import { getCarton } from "../utils/planning";
import { loadJson, saveJson } from "../utils/storage";
import { CartContext } from "./CartContext";

const STORAGE_KEY = "yolkfolk.cart.v1";
const NOTICE_MS = 2400;

// Only ids and box contents are saved. Names and prices always come from the
// current catalog, so an old cart can never bring back an old price.
function rebuildItem({ id, counts, design }) {
  if (design) return createDesignItem(design);
  if (Array.isArray(counts)) {
    const size = counts.reduce((sum, n) => sum + n, 0);
    return boxSummary(size, counts).item;
  }
  return catalog.find((product) => product.id === id);
}

function restoreCart() {
  try {
    return (loadJson(STORAGE_KEY) ?? []).flatMap((saved) => {
      if (!Number.isSafeInteger(saved.qty) || saved.qty < 1) return [];
      const item = rebuildItem(saved);
      return item?.id === saved.id ? [{ item, qty: saved.qty }] : [];
    });
  } catch {
    return [];
  }
}

function saveCart(lines) {
  saveJson(
    STORAGE_KEY,
    lines.map(({ item, qty }) => ({
      id: item.id,
      counts: item.counts,
      design: item.design,
      qty,
    })),
  );
}

function describeAction(action, lines) {
  const item =
    action.item ??
    action.line?.item ??
    lines.find((line) => line.item.id === action.id)?.item;
  if (!item) return "Cart cleared";
  return item.name + (action.type === "add" ? " added" : " · cart updated");
}

function describeTotals({ count, eggs, cents }) {
  const cartons = count === 1 ? " carton, " : " cartons, ";
  return count + cartons + eggs + " eggs. Total " + money(cents);
}

export function CartProvider({ children }) {
  const [lines, updateLines] = useReducer(cartReducer, [], restoreCart);
  const [notice, setNotice] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const summary = totals(lines);
  const status = describeTotals(summary);

  useEffect(() => saveCart(lines), [lines]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  function dispatch(action) {
    updateLines(action);
    // A new object restarts the timer even when the text is the same.
    setNotice({ text: describeAction(action, lines) });
  }

  // `cartons` maps a carton size to a quantity, as splitIntoCartons returns.
  function addCartons(cartons, kind) {
    for (const size of CARTON_SIZES) {
      for (let n = 0; n < cartons[size]; n++)
        dispatch({ type: "add", item: getCarton(size, kind) });
    }
  }

  const cart = {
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
