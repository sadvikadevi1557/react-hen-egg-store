import React, { useState } from "react";
import { Link } from "react-router-dom";
import { assortment, DOZEN } from "../../data/products";
import { describeContents, getSizeVariant } from "../../utils/catalog";
import { money } from "../../utils/format";
import BuyButton from "../common/BuyButton";
import Carton from "../common/Carton";
import SectionHeading from "../common/SectionHeading";
import SizePicker from "../common/SizePicker";
import PreviewButton from "../preview/PreviewButton";

// The collection to show first, from January to December.
const seasonByMonth = [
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
const seasons = [
  { id: "spring", label: "Spring" },
  { id: "summer", label: "Summer" },
  { id: "autumn", label: "Autumn" },
  { id: "winter", label: "Winter" },
  { id: "valentine", label: "Valentine’s" },
  { id: "easter", label: "Easter" },
];

export default function Seasons() {
  const [season, setSeason] = useState(seasonByMonth[new Date().getMonth()]);
  const [size, setSize] = useState(DOZEN);
  const variety = assortment.find(({ id }) => id === season);
  const item = getSizeVariant(variety, size);

  return (
    <section className="seasonal wrap" id="seasons">
      <SectionHeading>Seasonal collections</SectionHeading>
      <h2>Through the seasons.</h2>
      <div className="studio-pills">
        {seasons.map(({ id, label }) => (
          <button
            key={id}
            aria-pressed={season === id}
            onClick={() => setSeason(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="season-card" style={{ background: variety.color }}>
        <Link to={"/eggs/" + item.id} state={{ fromShop: true }}>
          <Carton product={item} />
        </Link>
        <div>
          <h3>{variety.name}</h3>
          <p>{variety.description}</p>
          <SizePicker
            className="studio-pills"
            label="Seasonal carton size"
            value={size}
            onChange={setSize}
          />
          <p>{describeContents(item)}</p>
          <div className="pricing">
            <strong>{money(item.price)}</strong>
            <PreviewButton product={item} />
          </div>
          <BuyButton item={item} />
        </div>
      </div>
    </section>
  );
}
