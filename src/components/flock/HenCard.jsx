import React from "react";
import { Link } from "react-router-dom";
import { shells } from "../../data/products";
import { money } from "../../utils/format";
import Egg from "../common/Egg";

export default function HenCard({
  hen,
  kind,
  actionLabel,
  onAction,
  children,
}) {
  const product = shells[kind];
  return (
    <div className="hen-card">
      <div aria-live="polite">
        <small>{hen.title}</small>
        <h3>{hen.name}</h3>
        <p>{hen.story}</p>
      </div>
      <Link
        className="hen-product"
        to={"/eggs/" + product.id}
        state={{ fromShop: true }}
      >
        <svg viewBox="-52 -65 104 130">
          <Egg kind={kind} />
        </svg>
        <span>
          {product.name} ↗<small>{money(product.price)} / dozen</small>
        </span>
      </Link>
      <button className="primary" onClick={onAction}>
        {actionLabel}
      </button>
      {children}
    </div>
  );
}
