import React, { useState, useMemo } from "react";
import {
  Link,
  Routes,
  Route,
} from "react-router-dom";
import { products, assortment, money } from "./store";
import { Portrait } from "./Egg";
import { searchProducts } from "./commerce";
import { Buy } from "./Cart";

const defaults = { size: "12", query: "", sort: "featured", budget: "", color: "all" };

const ProductDetail = React.lazy(() => import("./ProductDetail"));

function ProductCard({ item }) {
  return (
    <article>
      <Link
        className="product-link"
        to={"/eggs/" + item.id}
        state={{ fromShop: true }}
        aria-label={"View " + item.name + " details"}
      >
        <Portrait product={item} />
        <h3>
          {item.name} <span aria-hidden="true">↗</span>
        </h3>
      </Link>
      <p>
        {item.size ?? 12} hen eggs <b>{money(item.price)}</b>
      </p>
      <Buy item={item} />
    </article>
  );
}

export default function Shop() {
  const [filters, setFilters] = useState(defaults);
  const update = (field, value) =>
    setFilters((current) => ({ ...current, [field]: value }));
  const matches = useMemo(
    () =>
      searchProducts({
        ...filters,
        budget: Number(filters.budget) || Infinity,
      }),
    [filters],
  );
  return (
    <section id="shop" aria-labelledby="shop-title">
      <div className="wrap">
        <div className="eyebrow">
          <span />
          The egg shop
        </div>
        <div className="shop-head">
          <h2 id="shop-title">Pick your carton.</h2>
          <a href="#builder" className="primary">
            Build your own box <span>↓</span>
          </a>
        </div>
        <div className="tools">
          <label>
            Search eggs
            <input
              type="search"
              placeholder="Try pearl, brown or brunch"
              value={filters.query}
              onChange={(e) => update("query", e.target.value)}
            />
          </label>
          <label>
            Carton size
            <select value={filters.size} onChange={e => update("size", e.target.value)}>
              <option value="all">All sizes</option>
              {[6, 12, 24].map(n => <option key={n} value={n}>{n} eggs</option>)}
            </select>
          </label>
          <label>
            Price per carton
            <select
              value={filters.budget}
              onChange={(e) => update("budget", e.target.value)}
            >
              <option value="">Any price</option>
              {[400, 600, 700, 800, 1200, 1500].map((n) => (
                <option value={n} key={n}>
                  Up to {money(n)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Sort by
            <select
              value={filters.sort}
              onChange={(e) => update("sort", e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="low">Price, low to high</option>
              <option value="high">Price, high to low</option>
              <option value="name">Name, A to Z</option>
            </select>
          </label>
        </div>
        <div className="results">
          <div
            className="filters"
            role="group"
            aria-label="Filter by shell color"
          >
            {["all", ...products.map((p) => p.id)].map((k) => (
              <button
                key={k}
                aria-pressed={filters.color === k}
                onClick={() => update("color", k)}
              >
                {k === "all" ? "All eggs" : k}
              </button>
            ))}
          </div>
          <output>
            {matches.length} of {assortment.length * (filters.size === "all" ? 3 : 1)} cartons
          </output>
          <button className="text-link" onClick={() => setFilters(defaults)}>
            Reset filters
          </button>
        </div>
        {matches.length ? (
          <div className="cards">
            {matches.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="empty">
            <h3>No matching cartons</h3>
            <p>Try another search or reset the filters above.</p>
          </div>
        )}
      </div>
      <React.Suspense fallback={<p role="status">Opening carton…</p>}>
      <Routes>
        <Route path="/" element={null} />
        <Route path="/eggs/:id" element={<ProductDetail />} />
        <Route path="*" element={<ProductDetail />} />
      </Routes>
      </React.Suspense>
    </section>
  );
}
