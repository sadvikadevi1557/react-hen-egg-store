import type { ReactNode } from "react";
import type { Hen } from "../../data/flock";
import { shells } from "../../data/products";
import type { ShellKind } from "../../types";
import { money } from "../../utils/format";
import Egg from "../common/Egg";
import ProductLink from "../common/ProductLink";

interface HenCardProps {
  hen: Hen;
  kind: ShellKind; // The shell this hen lays.
  actionLabel: string;
  onAction: () => void;
  children: ReactNode;
}

export default function HenCard({
  hen,
  kind,
  actionLabel,
  onAction,
  children,
}: HenCardProps) {
  const product = shells[kind];
  return (
    <div className="hen-card">
      <div aria-live="polite">
        <small>{hen.title}</small>
        <h3>{hen.name}</h3>
        <p>{hen.story}</p>
      </div>
      <ProductLink className="hen-product" productId={product.id}>
        <svg viewBox="-52 -65 104 130">
          <Egg kind={kind} />
        </svg>
        <span>
          {product.name} ↗<small>{money(product.price)} / dozen</small>
        </span>
      </ProductLink>
      <button className="primary" onClick={onAction}>
        {actionLabel}
      </button>
      {children}
    </div>
  );
}
