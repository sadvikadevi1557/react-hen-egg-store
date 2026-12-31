import { Link } from "react-router-dom";
import { shells } from "../../data/products";
import { bowlEggs } from "../../data/story";
import type { ShellKind } from "../../types";
import { money } from "../../utils/format";

interface BowlLinksProps {
  kinds: ShellKind[];
  highlighted: number | null;
  onHighlight: (index: number | null) => void;
}

// Invisible links on top of the eggs in the illustration.
export default function BowlLinks({
  kinds,
  highlighted,
  onHighlight,
}: BowlLinksProps) {
  const product = highlighted === null ? null : shells[kinds[highlighted]];
  return (
    <>
      {bowlEggs.map(({ x, y }, index) => {
        const { id, name, price } = shells[kinds[index]];
        const highlight = () => onHighlight(index);
        const clear = () => onHighlight(null);
        return (
          <Link
            key={index}
            className="egg-hit"
            to={"/eggs/" + id}
            state={{ fromShop: true }}
            aria-label={name + " · " + money(price) + " per dozen"}
            // The illustration is 680 by 550, so this gives a percentage.
            style={{ left: x / 6.8 + "%", top: y / 5.5 + "%" }}
            onMouseEnter={highlight}
            onMouseLeave={clear}
            onFocus={highlight}
            onBlur={clear}
          />
        );
      })}
      <div className="bowl-note" aria-live="polite">
        {product
          ? product.name + " · " + money(product.price) + "/dozen"
          : "Explore the eggs ↗"}
      </div>
    </>
  );
}
