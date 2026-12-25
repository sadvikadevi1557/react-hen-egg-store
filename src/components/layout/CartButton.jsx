import React from "react";
import { useCart } from "../../context/CartContext";

function BagIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M4 7H20L21 21H3ZM8 10V6a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export default function CartButton() {
  const { count, openCart } = useCart();
  return (
    <button className="cart" onClick={openCart}>
      <BagIcon /> Demo cart <b>{count}</b>
    </button>
  );
}
