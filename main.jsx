import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import Story from "./Story";
import Shop from "./Shop";
import BoxBuilder from "./BoxBuilder";
import { CartProvider, useCart } from "./Cart";
import "./style.css";
import "./shopping.css";
const Planner = React.lazy(() => import("./Planner"));
const Recipes = React.lazy(() => import("./Recipes"));
import "./kitchen.css";
import "./story.css";
import "./collection.css";
import Flock from "./Flock";
import Seasons from "./Seasons";
import "./studio.css";
import "./farmhouse.css";

function Logo() {
  return (
    <a className="logo" href="#top" aria-label="Yolkfolk home">
      <svg width="41" height="48" viewBox="0 0 44 50" aria-hidden="true">
        <path
          d="M21 3C12 3 3 21 3 30C3 52 41 53 41 30C41 19 31 3 21 3Z"
          fill="#fffdf3"
          stroke="currentColor"
          strokeWidth="3"
        />
        <circle cx="22" cy="30" r="12" fill="#ffbd1a" />
        <path
          d="M17 28v2m10 -2v2m-8 4q3 4 6 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      Yolkfolk
    </a>
  );
}
function Bag() {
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

function CartButton() {
  const { count, openCart } = useCart();
  return (
    <button className="cart" onClick={openCart}>
      <Bag /> Demo cart <b>{count}</b>
    </button>
  );
}
class LoadBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed
      ? <div role="alert" className="wrap">This section couldn’t load. <button onClick={() => location.reload()}>Reload page</button></div>
      : this.props.children;
  }
}

function Kitchen({ request, selection }) {
  React.useLayoutEffect(() => {
    const id = location.hash.slice(1);
    if (["planner", "subscription", "recipes", "faq"].includes(id))
      document.getElementById(id)?.scrollIntoView();
  }, []);
  return <><Planner selection={selection} /><Recipes request={request} /></>;
}

function App() {
  const [selection, select] = React.useState(null);
  const [request, setRequest] = React.useState(null);
  const [preset, setPreset] = React.useState(null);
  // A direct fragment URL can arrive before React has mounted its section.
  React.useLayoutEffect(() => {
    const section = window.location.hash.slice(1);
    if (
      [
        "shop",
        "builder",
        "flock","seasons","faq",
        "kitchen",
        "planner",
        "subscription",
        "recipes",
      ].includes(section) &&
      window.scrollY === 0
    ) {
      document.getElementById(section)?.scrollIntoView();
    }
  }, []);
  return (
    <div id="top">
      <a className="skip" href="#shop">
        Skip to products
      </a>
      <header>
        <div className="wrap nav">
          <Logo />
          <nav aria-label="Main">
            <a href="#top">Egg story</a>
            <a href="#shop">Shop eggs</a>
            <a href="#builder">Build a box</a>
            <a href="#kitchen">Plan &amp; cook</a>
          </nav>
          <details className="jump" onBlur={e => {
            if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
          }} onKeyDown={e => {
            if (e.key === "Escape") {
              e.currentTarget.open = false;
              e.currentTarget.querySelector("summary").focus();
            }
          }}>
            <summary>Menu</summary>
            <div onClick={e => {
              if (!e.target.hash) return;
              e.currentTarget.parentElement.open = false;
              const target = document.getElementById(e.target.hash.slice(1));
              if (target) { target.tabIndex = -1; target.focus(); }
            }}>
              <a href="#shop">Shop eggs</a>
              <a href="#builder">Build a box</a>
              <a href="#flock">Meet the flock</a>
              <a href="#seasons">Seasonal eggs</a>
              <a href="#planner">Calculator</a>
              <a href="#subscription">Subscriptions</a>
              <a href="#recipes">Recipes</a>
              <a href="#faq">FAQ</a>
            </div>
          </details>
          <CartButton />
        </div>
      </header>
      <main>
        <Story onRecipe={setRequest} onMix={setPreset} />
        <LoadBoundary><Shop onRecipe={setRequest} onPlan={item => select({...item})} /></LoadBoundary>
        <BoxBuilder preset={preset} />
        <Flock/>
        <Seasons/>
        <div
          className="kitchen-links"
          id="kitchen"
          role="navigation"
          aria-label="Planning and cooking"
        >
          <a href="#planner">Calculator</a>
          <a href="#subscription">Subscriptions</a>
          <a href="#recipes">Recipe finder</a>
        </div>
        <LoadBoundary>
          <React.Suspense fallback={<p className="wrap" role="status">Loading kitchen…</p>}>
            <Kitchen request={request} selection={selection} />
          </React.Suspense>
        </LoadBoundary>
        <section id="faq" className="wrap">
          <h2>Egg questions</h2>
          <details>
            <summary>What comes in each carton?</summary>Choose 6, 12 or 24 hen eggs. The Farmhouse Mix includes equal numbers of each shell color.
            You can also build a custom box of 6, 12 or 24 eggs.
          </details>
          <details>
            <summary>How do demo subscriptions work?</summary>
            Use the{" "}
            <a className="text-link" href="#planner">
              calculator
            </a>{" "}
            to estimate your weekly mix, then save a sample{" "}
            <a className="text-link" href="#subscription">
              plan
            </a>
            . You can change or pause it in this browser. The plan is separate
            from your one-time demo cart.
          </details>
          <details>
            <summary>Can I place a real order?</summary>This is a demo store
            with sample prices in US dollars. No orders, payments or deliveries
            are made.
          </details>
        </section>
      </main>
      <footer className="wrap">
        <Logo />
        <div>React + Vite demo store<br /><small>Sample prices in USD · No real orders</small></div>
        <div className="footlinks">
          <a href="#shop">Shop</a><a href="#builder">Build a box</a>
          <a href="#kitchen">Plan &amp; cook</a><a href="#faq">FAQ</a>
          <a href="https://github.com/sadvikadevi1557/react-hen-egg-store">GitHub ↗</a>
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <CartProvider>
      <App/>
    </CartProvider>
  </BrowserRouter>,
);
