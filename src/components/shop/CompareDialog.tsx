import type { Product } from "../../types";
import { describeContents, getVariety } from "../../utils/catalog";
import { money } from "../../utils/format";
import BuyButton from "../common/BuyButton";
import Carton from "../common/Carton";
import Modal, { CloseButton } from "../common/Modal";
import Toast from "../common/Toast";

interface CompareDialogProps {
  items: Product[];
  onRemove: (item: Product) => void;
  onClose: () => void;
}

export default function CompareDialog({
  items,
  onRemove,
  onClose,
}: CompareDialogProps) {
  return (
    <Modal
      className="detail comparison"
      labelledBy="comparison-title"
      onClose={onClose}
    >
      <CloseButton label="Close comparison" onClick={onClose} />
      <Toast />
      <h2 id="comparison-title">Compare cartons</h2>
      <div className="compare-row">
        {items.map((item) => (
          <section key={item.id}>
            <Carton product={item} />
            <h3>{getVariety(item).name}</h3>
            <strong>
              {item.size} eggs · {money(item.price)}
            </strong>
            <div>{money(item.price / item.size)} per egg</div>
            <p>{describeContents(item)}</p>
            <BuyButton item={item} />
            <button className="text-link" onClick={() => onRemove(item)}>
              Remove
            </button>
          </section>
        ))}
      </div>
    </Modal>
  );
}
