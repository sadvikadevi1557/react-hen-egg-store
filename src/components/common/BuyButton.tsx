import { useRef } from "react";
import { useCart } from "../../context/CartContext";
import type { CartItem } from "../../types";
import Stepper from "./Stepper";

export default function BuyButton({ item }: { item: CartItem }) {
  const { lines, dispatch } = useCart();
  const qty = lines.find((line) => line.item.id === item.id)?.qty ?? 0;
  const container = useRef<HTMLDivElement>(null);
  function change(delta: number) {
    dispatch(
      delta > 0 ? { type: "add", item } : { type: "decrease", id: item.id },
    );
    // The button and the stepper replace each other, so keep keyboard focus here.
    if (qty === 0 || qty + delta === 0)
      requestAnimationFrame(() =>
        container.current
          ?.querySelector<HTMLButtonElement>("button:last-child")
          ?.focus({ preventScroll: true }),
      );
  }
  return (
    <div ref={container} className="buy">
      {qty ? (
        <Stepper label={item.name + " cartons"} value={qty} onChange={change} />
      ) : (
        <button
          className="primary"
          aria-label={"Add " + item.name + " to demo cart"}
          onClick={() => change(1)}
        >
          Add to cart <span>+</span>
        </button>
      )}
    </div>
  );
}
