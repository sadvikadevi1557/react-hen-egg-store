import { useState } from "react";
import { Link } from "react-router-dom";
import type { CartonSize, Product } from "../../types";
import { describeContents, getCategory, getVariety } from "../../utils/catalog";
import { money } from "../../utils/format";
import BuyButton from "../common/BuyButton";
import Carton from "../common/Carton";
import SizePicker from "../common/SizePicker";

interface ProductCardProps {
  item: Product;
  sizes: CartonSize[]; // The sizes that pass the shop filters.
  onSizeChange: (size: CartonSize) => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  isCompared: boolean;
  compareDisabled: boolean;
  onToggleCompare: () => void;
  onPlan?: (item: Product) => void;
}

export default function ProductCard({
  item,
  sizes,
  onSizeChange,
  isFavorite,
  onToggleFavorite,
  isCompared,
  compareDisabled,
  onToggleCompare,
  onPlan,
}: ProductCardProps) {
  const [isClosed, setIsClosed] = useState(false);
  // Hovering opens a closed carton for a moment.
  const [isHovered, setIsHovered] = useState(false);
  const { name } = getVariety(item);

  function toggleCarton() {
    setIsHovered(false);
    setIsClosed(!isClosed);
  }

  return (
    <article
      className="carton-card"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="pack">
        <button
          className="unbox"
          aria-label={(isClosed ? "Open " : "Close ") + name + " carton"}
          onClick={toggleCarton}
        >
          <Carton product={item} open={!isClosed || isHovered} />
          <span>{isClosed ? "Open carton" : "See label"}</span>
        </button>
        <button
          className="heart"
          aria-label={"Favorite " + name}
          aria-pressed={isFavorite}
          onClick={onToggleFavorite}
        >
          <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 21C8 17 2 13 2 8A5.5 5.5 0 0 1 12 5 5.5 5.5 0 0 1 22 8C22 13 16 17 12 21Z"
              stroke="currentColor"
              strokeWidth="2"
              fill={isFavorite ? "currentColor" : "none"}
            />
          </svg>
        </button>
        <span className="stamp">{getCategory(item)}</span>
      </div>
      <Link
        className="product-link"
        to={"/eggs/" + item.id}
        state={{ fromShop: true }}
        aria-label={"View " + name + " details"}
      >
        <h3>
          {name} <span aria-hidden="true">↗</span>
        </h3>
        <small>{describeContents(item)}</small>
      </Link>
      <SizePicker
        compact
        label={name + " carton size"}
        value={item.size}
        onChange={onSizeChange}
        isDisabled={(size) => !sizes.includes(size)}
        getOptionLabel={(size) => name + " " + size + " eggs"}
      />
      <div className="pricing">
        <strong>{money(item.price)}</strong>
        <small>{money(item.price / item.size)} / egg</small>
      </div>
      <BuyButton item={item} />
      <div className="extras">
        <label>
          <input
            type="checkbox"
            checked={isCompared}
            disabled={compareDisabled}
            aria-label={"Compare " + name}
            onChange={onToggleCompare}
          />{" "}
          Compare
        </label>
        <a href="#subscription" onClick={() => onPlan?.(item)}>
          Plan ↗
        </a>
      </div>
    </article>
  );
}
