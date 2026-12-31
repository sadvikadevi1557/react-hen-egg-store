import {
  LABEL_MAX_LENGTH,
  MESSAGE_MAX_LENGTH,
  stickers,
  wraps,
} from "../../data/cartonDesign";
import type { CartonDesign, DesignOptions } from "../../types";
import Lid from "../common/Lid";
import PreviewButton from "../preview/PreviewButton";

interface CartonCustomizerProps {
  design: CartonDesign;
  showLid: boolean;
  onChange: (changes: Partial<DesignOptions>) => void;
}

// Choose the wrap, name, gift note and sticker.
export default function CartonCustomizer({
  design,
  showLid,
  onChange,
}: CartonCustomizerProps) {
  return (
    <div className="customize">
      <div className="packing-head">
        <h3>Make it yours</h3>
        <PreviewButton design={design} />
      </div>
      <div className="swatches">
        {wraps.map(({ name, color }, index) => (
          <button
            key={name}
            aria-label={name}
            title={name}
            aria-pressed={design.wrap === index}
            style={{ background: color }}
            onClick={() => onChange({ wrap: index })}
          />
        ))}
        <span>{wraps[design.wrap].name}</span>
      </div>
      <label>
        Carton name
        <input
          value={design.label}
          maxLength={LABEL_MAX_LENGTH}
          placeholder="My breakfast box"
          onChange={(e) => onChange({ label: e.target.value })}
        />
      </label>
      <label>
        Gift note
        <input
          value={design.message}
          maxLength={MESSAGE_MAX_LENGTH}
          placeholder="Made with a little sunshine"
          onChange={(e) => onChange({ message: e.target.value })}
        />
      </label>
      <div className="studio-pills">
        {stickers.map(({ name }, index) => (
          <button
            key={name}
            aria-pressed={design.sticker === index}
            onClick={() => onChange({ sticker: index })}
          >
            {name}
          </button>
        ))}
      </div>
      {showLid && <Lid design={design} />}
    </div>
  );
}
