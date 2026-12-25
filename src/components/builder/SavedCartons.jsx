import React from "react";
import { createDesignItem } from "../../utils/cartonDesign";
import { money } from "../../utils/format";
import Lid from "../common/Lid";

export default function SavedCartons({ designs, onEdit, onReorder, onDelete }) {
  if (!designs.length) return null;
  return (
    <div className="saved-boxes">
      <h3>My cartons</h3>
      {designs.map((design, index) => {
        const item = createDesignItem(design);
        return (
          <div key={index}>
            <Lid design={design} />
            <span>
              {item.description} · {money(item.price)}
            </span>
            <button onClick={() => onEdit(index)}>Edit</button>
            <button onClick={() => onReorder(item)}>Reorder</button>
            <button onClick={() => onDelete(index)}>Delete</button>
          </div>
        );
      })}
    </div>
  );
}
