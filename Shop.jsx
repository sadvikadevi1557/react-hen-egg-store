import React, { useState, useMemo, useLayoutEffect, useRef } from "react";
import {
  Link,
  Routes,
  Route,
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";
import { products, money } from "./store";
import { Portrait } from "./Egg";
import { searchProducts } from "./commerce";
import { Buy, useCart } from "./Cart";

const defaults = { query: "", sort: "featured", budget: "", color: "all" };

function ProductDetail() {
  const { id } = useParams();
  const item = products.find((product) => product.id === id);
  const modal = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { openCart, status } = useCart();
  useLayoutEffect(() => {
    const el = modal.current;
    const title = document.title;
    document.title = (item?.name ?? "Product unavailable") + " · Yolkfolk";
    el.showModal();
    return () => {
      el.close();
      document.title = title;
    };
  }, [item]);
  function leave() {
    if (location.state?.fromShop) navigate(-1);
    else {
      navigate("/#shop", { replace: true });
      requestAnimationFrame(() =>
        document.getElementById("shop")?.scrollIntoView(),
      );
    }
  }
  return (
    <dialog
      ref={modal}
      className="detail"
      aria-labelledby="detail-title"
      onCancel={(e) => {
        e.preventDefault();
        leave();
      }}
      onClick={(e) => {
        if (e.target === modal.current) leave();
      }}
    >
      <div className="detail-inner">
        <button
          className="close"
          aria-label="Close product details"
          onClick={leave}
        >
          ×
        </button>
        {item ? (
          <div className="detail-grid">
            <Portrait product={item} />
            <div>
              <div className="eyebrow">
                <span />
                Hen eggs
              </div>
              <h1 id="detail-title">{item.name}</h1>
              <p>{item.description}</p>
              <h3 className="total">
                12 eggs <span>{money(item.price)}</span>
              </h3>
              <Buy item={item} />
              <div className="detail-actions">
                <button className="text-link" onClick={leave}>
                  Back to shop
                </button>
                <button className="text-link" onClick={openCart}>
                  View demo cart
                </button>
              </div>
              <span className="sr" role="status">
                {status}
              </span>
            </div>
          </div>
        ) : (
          <>
            <h1 id="detail-title">That carton is unavailable.</h1>
            <button className="text-link" onClick={leave}>
              Back to shop
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}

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
        12 hen eggs <b>{money(item.price)}</b>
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
          <h2 id="shop-title">Pick your dozen.</h2>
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
            Price per dozen
            <select
              value={filters.budget}
              onChange={(e) => update("budget", e.target.value)}
            >
              <option value="">Any price</option>
              {[600, 700, 800].map((n) => (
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
            {matches.length} of {products.length} varieties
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
      <Routes>
        <Route path="/" element={null} />
        <Route path="/eggs/:id" element={<ProductDetail />} />
        <Route path="*" element={<ProductDetail />} />
      </Routes>
    </section>
  );
}
