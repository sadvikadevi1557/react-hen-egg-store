import React, {
  createContext,
  useContext,
  useReducer,
  useRef,
  useState,
  useLayoutEffect,
} from "react";
import { boxSummary, cartReducer, totals, slots, validate } from "./commerce";
import { catalog, money } from "./store";
import {designItem,wraps,stamps} from "./studio";
import {Lid} from "./Lid";
import { Carton as Portrait } from "./Carton";

const CartContext = createContext(null);
export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("CartProvider is required");
  return cart;
}

const key = "yolkfolk.cart.v1";
function restoreCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return saved.flatMap(({id, qty, counts, design}) => {
      if (!Number.isSafeInteger(qty) || qty < 1) return [];
      const item = design ? designItem(design) : Array.isArray(counts)
        ? boxSummary(counts.reduce((a,b) => a+b, 0), counts).item
        : catalog.find(p => p.id === id);
      return item && item.id === id ? [{item, qty}] : [];
    });
  } catch { return []; }
}

export function Toast() {
  const { notice } = useCart();
  return notice && <div className="toast" role="status">{notice.text}</div>;
}

export function CartProvider({ children }) {
  const [lines, update] = useReducer(cartReducer, [], restoreCart);
  const [notice, notify] = useState(null);
  function dispatch(action) {
    update(action);
    const item = action.item ?? action.line?.item ?? lines.find(line => line.item.id === action.id)?.item;
    notify({text: item ? item.name + (action.type === "add" ? " added" : " · cart updated") : "Cart cleared"});
  }
  React.useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(null), 2400);
    return () => clearTimeout(timer);
  }, [notice]);
  React.useEffect(() => {
    try {
      const saved = lines.map(({item, qty}) => ({id:item.id, counts:item.counts, design:item.design, qty}));
      localStorage.setItem(key, JSON.stringify(saved));
    } catch { /* Keep shopping in memory if storage is blocked. */ }
  }, [lines]);
  const [open, setOpen] = useState(false);
  const summary = totals(lines);
  const status =
    summary.count +
    (summary.count === 1 ? " carton, " : " cartons, ") +
    summary.eggs +
    " eggs. Total " +
    money(summary.cents);
  return (
    <CartContext.Provider
      value={{
        notice,
        lines,
        dispatch,
        ...summary,
        status,
        openCart: () => setOpen(true),
      }}
    >
      {children}
      {!open && <Toast />}
      <span className="sr" role="status">
        {status}
      </span>
      {open && <CartDialog dismiss={() => setOpen(false)} />}
    </CartContext.Provider>
  );
}

export function Stepper({
  label,
  value,
  onChange,
  disablePlus = false,
  disableMinus = false,
}) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button
        type="button"
        aria-label={"Decrease " + label}
        disabled={disableMinus}
        onClick={() => onChange(-1)}
      >
        −
      </button>
      <strong>{value}</strong>
      <button
        type="button"
        aria-label={"Increase " + label}
        disabled={disablePlus}
        onClick={() => onChange(1)}
      >
        +
      </button>
    </div>
  );
}

export function Buy({ item }) {
  const { lines, dispatch } = useCart();
  const qty = lines.find((line) => line.item.id === item.id)?.qty ?? 0;
  const container = useRef(null);
  function change(delta) {
    dispatch(
      delta > 0 ? { type: "add", item } : { type: "decrease", id: item.id },
    );
    if (qty === 0 || qty + delta === 0)
      requestAnimationFrame(() =>
        container.current
          ?.querySelector("button:last-child")
          ?.focus({ preventScroll: true }),
      );
  }
  return (
    <div ref={container} className="buy">
      {qty ? (
        <Stepper label={item.name + " cartons"} value={qty} onChange={change} />
      ) : (
        <button
          className="primary"
          aria-label={"Add " + item.name + " to demo cart"}
          onClick={() => change(1)}
        >
          Add to cart <span>+</span>
        </button>
      )}
    </div>
  );
}

function CheckoutForm({ values, setValues, review }) {
  const [attempted, setAttempted] = useState(false);
  const errors = attempted ? validate(values) : {};
  function submit(event) {
    event.preventDefault();
    setAttempted(true);
    const first = Object.keys(validate(values))[0];
    if (first) event.currentTarget.elements.namedItem(first).focus();
    else review();
  }
  const field = (id) => ({
    id: "demo-" + id,
    name: id,
    value: values[id],
    required: true,
    onChange: (e) => setValues({ ...values, [id]: e.target.value }),
    "aria-invalid": Boolean(errors[id]),
    "aria-describedby": errors[id] ? "error-" + id : undefined,
  });
  return (
    <form noValidate autoComplete="off" onSubmit={submit}>
      <h3>Farm stand pickup</h3>
      <p>Use fictional details. Nothing is sent or saved.</p>
      <button
        type="button"
        className="text-link"
        onClick={() =>
          setValues({
            name: "Robin Green",
            email: "robin@example.com",
            slot: slots[0],
          })
        }
      >
        Use sample details
      </button>
      {["name", "email", "slot"].map((id, i) => (
        <div className="field" key={id}>
          <label htmlFor={"demo-" + id}>
            {["Pickup name", "Email", "Pickup window"][i]}
          </label>
          {id === "slot" ? (
            <select {...field(id)}>
              <option value="">Select a time</option>
              {slots.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          ) : (
            <input
              {...field(id)}
              type={id === "email" ? "email" : "text"}
              maxLength={100}
            />
          )}
          {errors[id] && (
            <small role="alert" id={"error-" + id}>
              {errors[id]}
            </small>
          )}
        </div>
      ))}
      <button className="primary">Review demo order →</button>
    </form>
  );
}

function Line({ line, editable, remove }) {
  const { item, qty } = line;
  const { dispatch } = useCart();
  return (
    <div className="line">
      {!item.counts && <Portrait product={item} />}
      <div className="line-body">
        <h3>{item.name}</h3>
        {item.counts && <small>{item.description}</small>}
        {item.design && <><Lid design={item.design}/><small>{wraps[item.design.wrap][0]} · {stamps[item.design.sticker]}</small></>}
        {editable ? (
          <>
            <Stepper
              label={
                item.name + " " + (item.counts ? item.description : "cartons")
              }
              value={qty}
              onChange={(d) => {
                if (d > 0) dispatch({ type: "add", item });
                else if (qty === 1) remove();
                else dispatch({ type: "decrease", id: item.id });
              }}
            />
            <button
              className="text-link"
              onClick={remove}
              aria-label={
                "Remove " +
                item.name +
                " " +
                (item.counts ? item.description : "")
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

function CartDialog({ dismiss }) {
  const { lines, count, cents, eggs, status, dispatch } = useCart();
  const [page, setPage] = useState("cart");
  const [removed, setRemoved] = useState(null);
  const [values, setValues] = useState({ name: "", email: "", slot: "" });
  const modal = useRef(null),
    heading = useRef(null);
  useLayoutEffect(() => {
    const el = modal.current;
    el.showModal();
    return () => el.close();
  }, []);
  useLayoutEffect(() => {
    modal.current.scrollTop = 0;
    heading.current.focus({ preventScroll: true });
  }, [page]);
  return (
    <dialog
      ref={modal}
      aria-labelledby="cart-title"
      onCancel={dismiss}
      onClick={(e) => {
        if (e.target === modal.current) dismiss();
      }}
    >
      <div className="drawer">
        <Toast />
        <button
          className="close"
          aria-label="Close demo cart"
          onClick={dismiss}
        >
          ×
        </button>
        <h2 id="cart-title" tabIndex={-1} ref={heading}>
          {
            {
              cart: "Demo cart",
              details: "Demo checkout",
              review: "Review order",
              done: "Demo complete",
            }[page]
          }
        </h2>
        <p>No payments or real orders.</p>
        <ol aria-label="Checkout progress" className="checkout-steps">
          {["cart","details","review","done"].map((step,i)=>
            <li key={step} aria-current={step===page?"step":undefined}>{["Cart","Pickup","Review","Done"][i]}</li>)}
        </ol>
        {page==="cart" && removed && <div className="undo">
          <span>{removed.item.name} removed</span>
          <button className="text-link" onClick={()=>{
            dispatch({type:"restore",line:removed});
            setRemoved(null);
            heading.current.focus();
          }}>Undo</button>
        </div>}
        {page === "done" ? (
          <h3>Thanks for trying Yolkfolk! Your demo cart is now empty.</h3>
        ) : !count ? (
          <h3>Your cart is empty.</h3>
        ) : (
          <>
            {page !== "details" &&
              lines.map((line) => (
                <Line
                  key={line.item.id}
                  line={line}
                  editable={page === "cart"}
                  remove={() => {
                    setRemoved(line);
                    dispatch({ type: "remove", id: line.item.id });
                    heading.current.focus();
                  }}
                />
              ))}
            <h3 className="total">
              {eggs} eggs <span>{money(cents)}</span>
            </h3>
            {page === "cart" && (
              <button className="primary" onClick={() => setPage("details")}>
                Demo checkout →
              </button>
            )}
            {page === "details" && (
              <CheckoutForm
                values={values}
                setValues={setValues}
                review={() => setPage("review")}
              />
            )}
            {page === "review" && (
              <>
                <div className="receipt">
                  <h3>Farm stand pickup</h3>
                  {values.name}
                  <br />
                  {values.email}
                  <br />
                  {values.slot}
                </div>
                <button
                  className="primary"
                  onClick={() => {
                    dispatch({ type: "clear" });
                    setValues({ name: "", email: "", slot: "" });
                    setPage("done");
                  }}
                >
                  Finish demo
                </button>
                <button className="back" onClick={() => setPage("details")}>
                  Edit pickup details
                </button>
              </>
            )}
            {page !== "cart" && (
              <button className="back" onClick={() => setPage("cart")}>
                Edit demo cart
              </button>
            )}
          </>
        )}
        <button className="back" onClick={dismiss}>
          Continue shopping
        </button>
        <span className="sr" role="status">
          {status}
        </span>
      </div>
    </dialog>
  );
}
