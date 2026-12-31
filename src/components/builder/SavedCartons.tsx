import type { CartItem, CompleteDesign } from "../../types";
import { createDesignItem } from "../../utils/cartonDesign";
import { money } from "../../utils/format";
import Lid from "../common/Lid";

interface SavedCartonsProps {
  designs: CompleteDesign[];
  onEdit: (index: number) => void;
  onReorder: (item: CartItem) => void;
  onDelete: (index: number) => void;
}

export default function SavedCartons({
  designs,
  onEdit,
  onReorder,
  onDelete,
}: SavedCartonsProps) {
  if (!designs.length) return null;
  return (
    <div className="saved-boxes">
      <h3>My cartons</h3>
      {designs.map((design, index) => {
        const item = createDesignItem(design);
        if (!item) return null;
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
