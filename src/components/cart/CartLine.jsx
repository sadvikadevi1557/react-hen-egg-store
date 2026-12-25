import React from "react";
import { useCart } from "../../context/CartContext";
import { stickers, wraps } from "../../data/cartonDesign";
import { money } from "../../utils/format";
import Carton from "../common/Carton";
import Lid from "../common/Lid";
import Stepper from "../common/Stepper";

export default function CartLine({ line, editable, onRemove }) {
  const { dispatch } = useCart();
  const { item, qty } = line;
  const isCustomBox = Boolean(item.counts);

  function handleQtyChange(amount) {
    if (amount > 0) dispatch({ type: "add", item });
    else if (qty === 1) onRemove();
    else dispatch({ type: "decrease", id: item.id });
  }

  return (
    <div className="line">
      {!isCustomBox && <Carton product={item} />}
      <div className="line-body">
        <h3>{item.name}</h3>
        {isCustomBox && <small>{item.description}</small>}
        {item.design && (
          <>
            <Lid design={item.design} />
            <small>
              {wraps[item.design.wrap].name} ·{" "}
              {stickers[item.design.sticker].name}
            </small>
          </>
        )}
        {editable ? (
          <>
            <Stepper
              label={
                item.name + " " + (isCustomBox ? item.description : "cartons")
              }
              value={qty}
              onChange={handleQtyChange}
            />
            <button
              className="text-link"
              onClick={onRemove}
              aria-label={
                "Remove " +
                item.name +
                " " +
                (isCustomBox ? item.description : "")
              }
            >
              Remove
            </button>
          </>
        ) : (
          <div>
            {qty} × {money(item.price)}
          </div>
        )}
      </div>
      <b>{money(item.price * qty)}</b>
    </div>
  );
}
