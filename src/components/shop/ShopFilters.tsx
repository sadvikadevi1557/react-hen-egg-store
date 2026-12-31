import { useState } from "react";
import { assortment, CARTON_SIZES, shells } from "../../data/products";
import { money } from "../../utils/format";
import type { ShopFilterValues } from "../../utils/search";

const budgets = [400, 600, 700, 800, 1000, 1200, 1500];
const colors: { id: string; label: string; swatch?: string }[] = [
  { id: "all", label: "All eggs" },
  ...shells.map(({ id, shell }) => ({ id, label: id, swatch: shell[1] })),
  { id: "mixed", label: "mixed" },
];

interface ShopFiltersProps {
  filters: ShopFilterValues;
  onChange: (name: keyof ShopFilterValues, value: string) => void;
  onReset: () => void;
  matchCount: number;
}

export default function ShopFilters({
  filters,
  onChange,
  onReset,
  matchCount,
}: ShopFiltersProps) {
  // Small screens hide most filters until this is on.
  const [isExpanded, setIsExpanded] = useState(false);
  const expandedClass = isExpanded ? " expanded" : "";

  return (
    <>
      <div className={"tools collection-tools" + expandedClass}>
        <label>
          Search eggs
          <input
            type="search"
            placeholder="Try rainbow, mint or brunch"
            value={filters.query}
            onChange={(e) => onChange("query", e.target.value)}
          />
        </label>
        <button
          className="filter-toggle"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? "Hide filters" : "Filters & sort"}
        </button>
        <label>
          Carton size
          <select
            value={filters.size}
            onChange={(e) => onChange("size", e.target.value)}
          >
            <option value="all">All sizes</option>
            {CARTON_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} eggs
              </option>
            ))}
          </select>
        </label>
        <label>
          Price per carton
          <select
            value={filters.budget}
            onChange={(e) => onChange("budget", e.target.value)}
          >
            <option value="">Any price</option>
            {budgets.map((cents) => (
              <option key={cents} value={cents}>
                Up to {money(cents)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sort by
          <select
            value={filters.sort}
            onChange={(e) => onChange("sort", e.target.value)}
          >
            <option value="featured">Featured</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
            <option value="name">Name, A to Z</option>
          </select>
        </label>
      </div>
      <div className={"results collection-results" + expandedClass}>
        <div
          className="filters"
          role="group"
          aria-label="Filter by shell color"
        >
          {colors.map(({ id, label, swatch }) => (
            <button
              key={id}
              aria-pressed={filters.color === id}
              onClick={() => onChange("color", id)}
            >
              {swatch && <i style={{ background: swatch }} />}
              {label}
            </button>
          ))}
        </div>
        <output>
          {matchCount} of {assortment.length} varieties
        </output>
        <button className="text-link" onClick={onReset}>
          Reset filters
        </button>
      </div>
    </>
  );
}
