import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Hen } from "../../data/flock";
import { shells } from "../../data/products";
import type { ShellKind } from "../../types";
import { money } from "../../utils/format";
import Egg from "../common/Egg";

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
