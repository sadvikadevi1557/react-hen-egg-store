import { lazy, Suspense, useRef, useState } from "react";
import { Route, Routes } from "react-router-dom";
import { assortment } from "../../data/products";
import { parseList, useLocalStorage } from "../../hooks/useLocalStorage";
import { useProductFilters } from "../../hooks/useProductFilters";
import type { CartonSize, Product, RecipeRequest } from "../../types";
import { catalog, getSizeVariant } from "../../utils/catalog";
import { toggleItem } from "../../utils/toggleItem";
import SectionHeading from "../common/SectionHeading";
import CompareDialog from "./CompareDialog";
import Pagination from "./Pagination";
import ProductCard from "./ProductCard";
import QuizButton from "./QuizButton";
import ShopFilters from "./ShopFilters";

const ProductDetail = lazy(() => import("./ProductDetail"));

const MAX_COMPARED = 3;
const groups = ["all", "Single color", "Signature", "Everyday", "Seasonal"];

// Keeps only ids that are still sold.
function parseFavorites(data: unknown) {
  const ids = parseList(data);
  return assortment.map(({ id }) => id).filter((id) => ids.includes(id));
}

interface ShopProps {
  onPlan?: (item: Product) => void;
  onRecipe?: (request: RecipeRequest) => void;
}

export default function Shop({ onPlan, onRecipe }: ShopProps) {
  const [favoriteIds, setFavoriteIds] = useLocalStorage(
    "yolkfolk.favorites.v1",
    { parse: parseFavorites },
  );
  const shop = useProductFilters(favoriteIds);
  const [comparedIds, setComparedIds] = useState<string[]>([]);
  const [isComparing, setIsComparing] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const comparedItems = comparedIds
    .map((id) => catalog.find((item) => item.id === id))
    .filter((item) => item !== undefined);
  const noFavoritesYet = shop.onlyFavorites && !favoriteIds.length;

  function changePage(page: number) {
    shop.setPage(page);
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView?.({ block: "start" });
  }
  function changeSize(item: Product, size: CartonSize) {
    shop.chooseSize(item.baseId, size);
    // A compared carton changes size too. The Set avoids comparing it twice.
    const newId = getSizeVariant(item, size).id;
    const nextIds = comparedIds.map((id) => (id === item.id ? newId : id));
    setComparedIds([...new Set(nextIds)]);
  }
  function removeCompared(item: Product) {
    if (comparedIds.length === 1) setIsComparing(false);
    setComparedIds(comparedIds.filter((id) => id !== item.id));
  }

  return (
    <section id="shop" aria-labelledby="shop-title">
      <div className="wrap">
        <SectionHeading>The egg shop</SectionHeading>
        <div className="shop-head">
          <h2 id="shop-title" ref={headingRef} tabIndex={-1}>
            Pick your carton.
          </h2>
          <a className="text-link" href="#flock">
            Visit the farm ↓
          </a>
          <QuizButton onRecipe={onRecipe} />
          <a href="#builder" className="primary">
            Build your own box <span>↓</span>
          </a>
        </div>

        <div className="shop-tabs">
          {groups.map((group) => (
            <button
              key={group}
              aria-pressed={!shop.onlyFavorites && shop.filters.group === group}
              onClick={() => shop.showGroup(group)}
            >
              {group === "all" ? "All collections" : group}
            </button>
          ))}
          <button
            aria-pressed={shop.onlyFavorites}
            onClick={shop.toggleFavorites}
          >
            ♡ Wishlist ({favoriteIds.length})
          </button>
        </div>

        <ShopFilters
          filters={shop.filters}
          onChange={shop.setFilter}
          onReset={shop.resetFilters}
          matchCount={shop.matchCount}
        />

        {comparedIds.length > 0 && (
          <div className="compare-bar">
            <button onClick={() => setIsComparing(true)}>
              Compare ({comparedIds.length}/{MAX_COMPARED}) ↗
            </button>
            <button onClick={() => setComparedIds([])}>Clear</button>
          </div>
        )}

        {shop.visibleCards.length ? (
          <div className="cards">
            {shop.visibleCards.map(({ item, sizes }) => {
              const isCompared = comparedIds.includes(item.id);
              return (
                <ProductCard
                  key={item.baseId}
                  item={item}
                  sizes={sizes}
                  onSizeChange={(size) => changeSize(item, size)}
                  isFavorite={favoriteIds.includes(item.baseId)}
                  onToggleFavorite={() =>
                    setFavoriteIds(toggleItem(favoriteIds, item.baseId))
                  }
                  isCompared={isCompared}
                  compareDisabled={
                    !isCompared && comparedIds.length >= MAX_COMPARED
                  }
                  onToggleCompare={() =>
                    setComparedIds(toggleItem(comparedIds, item.id))
                  }
                  onPlan={onPlan}
                />
              );
            })}
          </div>
        ) : (
          <div className="empty">
            <h3>
              {noFavoritesYet
                ? "Your wishlist is empty"
                : "No matching cartons"}
            </h3>
            <p>
              {noFavoritesYet
                ? "Tap a heart to save a favorite carton."
                : "Try another search or reset the filters above."}
            </p>
          </div>
        )}

        <Pagination
          page={shop.page}
          pageCount={shop.pageCount}
          onChange={changePage}
        />
        {isComparing && (
          <CompareDialog
            items={comparedItems}
            onRemove={removeCompared}
            onClose={() => setIsComparing(false)}
          />
        )}
      </div>

      <Suspense fallback={<p role="status">Opening carton…</p>}>
        <Routes>
          <Route path="/" element={null} />
          <Route path="/eggs/:id" element={<ProductDetail />} />
          <Route path="*" element={<ProductDetail />} />
        </Routes>
      </Suspense>
    </section>
  );
}
