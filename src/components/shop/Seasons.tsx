import { useState } from "react";
import { DOZEN } from "../../data/products";
import {
  describeContents,
  getSizeVariant,
  getVarietyById,
} from "../../utils/catalog";
import { money } from "../../utils/format";
import BuyButton from "../common/BuyButton";
import Carton from "../common/Carton";
import PillPicker from "../common/PillPicker";
import ProductLink from "../common/ProductLink";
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
  { id: "spring", name: "Spring" },
  { id: "summer", name: "Summer" },
  { id: "autumn", name: "Autumn" },
  { id: "winter", name: "Winter" },
  { id: "valentine", name: "Valentine’s" },
  { id: "easter", name: "Easter" },
];

function getCurrentSeason() {
  const currentId = seasonByMonth[new Date().getMonth()];
  return seasons.findIndex(({ id }) => id === currentId);
}

export default function Seasons() {
  const [season, setSeason] = useState(getCurrentSeason);
  const [size, setSize] = useState(DOZEN);
  const variety = getVarietyById(seasons[season].id);
  const item = getSizeVariant(variety, size);

  return (
    <section className="seasonal wrap" id="seasons">
      <SectionHeading>Seasonal collections</SectionHeading>
      <h2>Through the seasons.</h2>
      <PillPicker options={seasons} selected={season} onSelect={setSeason} />
      <div className="season-card" style={{ background: variety.color }}>
        <ProductLink productId={item.id}>
          <Carton product={item} />
        </ProductLink>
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
