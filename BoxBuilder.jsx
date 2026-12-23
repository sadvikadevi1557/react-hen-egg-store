import React, { useState } from "react";
import { varieties, capacities, boxSummary } from "./commerce";
import { Stepper, useCart } from "./Cart";
import { Egg } from "./Egg";
import { money } from "./store";

function Tray({ size, counts }) {
  const eggs = counts.flatMap((n, i) => Array(n).fill(i));
  return (
    <div className={"tray " + (size === 6 ? "half" : "")} aria-hidden="true">
      {Array.from({ length: size }, (_, i) => (
        <div className="cup" key={i}>
          {i < eggs.length && (
            <svg viewBox="-54 -61 108 122">
              <Egg kind={eggs[i]} angle={i % 2 ? 6 : -6} />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}

export default function BoxBuilder({ preset }) {
  const [size, setSize] = useState(12);
  const [counts, setCounts] = useState([0, 0, 0]);
  React.useEffect(() => {
    if (preset) {
      setSize(12);
      setCounts(preset);
    }
  }, [preset]);
  const { dispatch, openCart } = useCart();
  const { filled, price, item } = boxSummary(size, counts);
  const remaining = size - filled;
  function adjust(index, amount) {
    setCounts((current) =>
      current.map((n, i) => (i === index ? n + amount : n)),
    );
  }
  return (
    <section
      id="builder"
      className="wrap builder"
      aria-labelledby="build-title"
    >
      <div>
        <div className="eyebrow">
          <span />
          Your own mix
        </div>
        <h2 id="build-title">Build a box.</h2>
        <p>Pick a size, then fill each spot with your favorite hen eggs.</p>
        <div className="filters" role="group" aria-label="Box size">
          {capacities.map((n) => (
            <button
              key={n}
              disabled={n < filled}
              aria-pressed={size === n}
              onClick={() => setSize(n)}
            >
              {n} eggs
            </button>
          ))}
        </div>
        {varieties.map((v, i) => (
          <div className="choice" key={v.id}>
            <svg
              viewBox="-52 -62 104 124"
              width="38"
              height="48"
              aria-hidden="true"
            >
              <Egg kind={i} angle={10} />
            </svg>
            <div>
              <h3>{v.name}</h3>
              <small>{money(v.price)} / dozen</small>
              <button className="text-link fill" disabled={!remaining}
                aria-label={"Fill remaining with " + v.name}
                onClick={() => adjust(i, remaining)}>Fill remaining</button>
            </div>
            <Stepper
              label={v.id + " eggs"}
              value={counts[i]}
              disableMinus={!counts[i]}
              disablePlus={!remaining}
              onChange={(amount) => adjust(i, amount)}
            />
          </div>
        ))}
        <small>
          Prices are prorated by the egg and rounded per box. Remove eggs before
          choosing a smaller size if needed.
        </small>
      </div>
      <div className="packing">
        <div className="packing-head">
          <strong>
            {filled} of {size} filled
          </strong>
          <button
            className="text-link"
            disabled={!filled}
            onClick={() => setCounts([0, 0, 0])}
          >
            Start over
          </button>
        </div>
        <Tray size={size} counts={counts} />
        <div className="packing-head" role="status">
          <span>
            {remaining ? remaining + " more to fill" : "Box complete"}
          </span>
          <h3>{money(price)}</h3>
        </div>
        <button
          className="primary"
          disabled={!item}
          onClick={() => {
            dispatch({ type: "add", item });
            openCart();
          }}
        >
          Add custom box to cart <span>+</span>
        </button>
      </div>
    </section>
  );
}
