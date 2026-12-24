import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Carton } from "./Carton";
import { assortment, money, variant, composition } from "./store";
import { Buy } from "./Cart";
import Preview from "./Preview";

const calendar = [
  "winter",
  "valentine",
  "spring",
  "easter",
  "spring",
  "summer",
  "summer",
  "summer",
  "autumn",
  "autumn",
  "autumn",
  "winter",
];
const seasons = ["spring", "summer", "autumn", "winter", "valentine", "easter"];
export default function Seasons() {
  const [id, set] = useState(calendar[new Date().getMonth()]);
  const [size, resize] = useState(12);
  const product = assortment.find((item) => item.id === id);
  const item = variant(product, size);
  return (
    <section className="seasonal wrap" id="seasons">
      <div className="eyebrow">
        <span />
        Seasonal collections
      </div>
      <h2>Through the seasons.</h2>
      <div className="studio-pills">
        {seasons.map((key, i) => (
          <button key={key} aria-pressed={id === key} onClick={() => set(key)}>
            {
              ["Spring", "Summer", "Autumn", "Winter", "Valentine’s", "Easter"][
                i
              ]
            }
          </button>
        ))}
      </div>
      <div className="season-card" style={{ background: product.color }}>
        <Link to={"/eggs/" + item.id} state={{ fromShop: true }}>
          <Carton product={item} />
        </Link>
        <div>
          <h3>{product.name}</h3>
          <p>{product.description}</p>
          <div className="studio-pills">
            {[6, 12, 24].map((n) => (
              <button
                key={n}
                aria-pressed={size === n}
                onClick={() => resize(n)}
              >
                {n} eggs
              </button>
            ))}
          </div>
          <p>{composition(item)}</p>
          <div className="pricing">
            <strong>{money(item.price)}</strong>
            <Preview product={item} />
          </div>
          <Buy item={item} />
        </div>
      </div>
    </section>
  );
}
