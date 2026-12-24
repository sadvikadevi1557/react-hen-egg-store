import React, { useEffect, useRef, useState } from "react";
import { capacities, boxSummary } from "./commerce";
import { shells, money } from "./store";
import { Stepper, useCart } from "./Cart";
import { Egg } from "./Egg";
import {
  blank,
  wraps,
  stamps,
  presets,
  fillMix,
  designItem,
  place,
} from "./studio";

const key = "yolkfolk.designs.v1";
function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]").filter(designItem);
  } catch {
    return [];
  }
}
function Shell({ kind }) {
  return (
    <svg viewBox="-56 -65 112 130" aria-hidden="true">
      <Egg kind={kind} />
    </svg>
  );
}
import Preview from "./Preview";
import { Lid } from "./Lid";
export default function BoxBuilder({ preset }) {
  const [slots, setSlots] = useState(Array(12).fill(null));
  const [options, setOptions] = useState(blank);
  const [active, pick] = useState(0);
  const [closed, seal] = useState(false);
  const [saved, setSaved] = useState(readSaved);
  const [editing, setEditing] = useState(-1);
  const [feedback, say] = useState("");
  const [moving, move] = useState(null);
  const [drag, setDrag] = useState(null);
  const [target, highlight] = useState(null);
  const pointer = useRef(null),
    suppress = useRef(false),
    box = useRef(null);
  const { dispatch, openCart } = useCart();
  const size = slots.length;
  const counts = shells.map((_, k) => slots.filter((v) => v === k).length);
  const { filled, price } = boxSummary(size, counts);
  const remaining = size - filled;
  const design = { ...options, slots };
  const item = designItem(design);
  function update(next, finish = true) {
    setSlots(next);
    seal(finish && !next.includes(null));
    move(null);
    say("");
  }
  useEffect(() => {
    if (preset) {
      update(preset.flatMap((n, k) => Array(n).fill(k)));
      setEditing(-1);
      setOptions(blank);
    }
  }, [preset]);
  function saveList(next, msg) {
    setSaved(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      say(msg);
    } catch {
      say("Browser storage unavailable. Changes last for this visit.");
    }
  }
  function save() {
    const next = saved.slice();
    const index = editing < 0 ? next.length : editing;
    next[index] = item.design;
    setEditing(index);
    saveList(next, "Saved to My cartons.");
  }
  function adjust(k, amount) {
    const next = slots.slice();
    if (amount < 0) next[next.lastIndexOf(k)] = null;
    else for (let n = 0; n < amount; n++) next[next.indexOf(null)] = k;
    update(next);
    pick(k);
  }
  function tap(i) {
    if (suppress.current) return;
    if (moving === -1) {
      if (slots[i] !== null) move(i);
      return;
    }
    if (moving !== null) update(place(slots, i, slots[moving], moving), false);
    else if (slots[i] === null) update(place(slots, i, active));
    else {
      const next = slots.slice();
      next[i] = null;
      update(next);
    }
  }
  function dropIndex(e) {
    const cell = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-cup]");
    return cell ? Number(cell.dataset.cup) : null;
  }
  function handlers(kind, source = null) {
    if (kind === null) return { onPointerDown: () => { suppress.current = false; } };
    return {
      onPointerDown(e) {
        if (e.button !== 0 || !e.isPrimary) return;
        suppress.current = false;
        pointer.current = { kind, source, x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture?.(e.pointerId);
      },
      onPointerMove(e) {
        const start = pointer.current;
        if (!start || !e.isPrimary) return;
        if (
          !suppress.current &&
          Math.hypot(e.clientX - start.x, e.clientY - start.y) < 7
        )
          return;
        suppress.current = true;
        setDrag({ ...start, x: e.clientX, y: e.clientY });
        highlight(dropIndex(e));
      },
      onPointerUp(e) {
        const start = pointer.current;
        if (!start || !e.isPrimary) return;
        if (suppress.current) {
          const dest = dropIndex(e);
          if (dest !== null) {
            const next = place(slots, dest, start.kind, start.source);
            if (next === slots)
              say("Choose an empty spot or drag a packed egg to swap.");
            else update(next, start.source === null);
          }
          setTimeout(() => {
            suppress.current = false;
          }, 0);
        }
        pointer.current = null;
        setDrag(null);
        highlight(null);
      },
      onPointerCancel() {
        pointer.current = null;
        setDrag(null);
        highlight(null);
        suppress.current = false;
      },
    };
  }
  function send(product) {
    const el = box.current;
    const cart = document.querySelector("header .cart");
    if (
      el?.animate &&
      cart &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const a = el.getBoundingClientRect(),
        b = cart.getBoundingClientRect();
      const token = document.createElement("span");
      token.className = "flying-pack";
      token.textContent = "Yolkfolk";
      token.style.left = a.left + a.width / 2 + "px";
      token.style.top = a.top + a.height / 2 + "px";
      document.body.append(token);
      const x = b.left + b.width / 2 - a.left - a.width / 2,
        y = b.top - a.top - a.height / 2;
      const flight = token.animate(
        [
          { transform: "rotate(-8deg)" },
          {
            transform: "translate(" + x + "px," + y + "px) scale(.25)",
            opacity: 0.4,
          },
        ],
        { duration: 520, easing: "ease-in" },
      );
      flight.onfinish = () => {
        token.remove();
        openCart();
      };
      flight.oncancel = () => token.remove();
      dispatch({ type: "add", item: product });
    } else {
      dispatch({ type: "add", item: product });
      openCart();
    }
  }
  return (
    <section
      id="builder"
      className="wrap workshop"
      aria-labelledby="build-title"
    >
      <div className="eyebrow">
        <span />
        The carton studio
      </div>
      <h2 id="build-title">Build a box.</h2>
      <p>
        Choose a mix or place each egg yourself. Finish with a label and a
        little note.
      </p>
      <div className="studio-grid">
        <div className="studio-tools">
          <h3>Choose your mix</h3>
          <div className="studio-pills" role="group" aria-label="Box size">
            {capacities.map((n) => (
              <button
                key={n}
                disabled={n < filled}
                aria-pressed={size === n}
                onClick={() => {
                  if (n !== size)
                    update([
                      ...slots.filter((v) => v !== null),
                      ...Array(n - filled).fill(null),
                    ]);
                }}
              >
                {n} eggs
              </button>
            ))}
          </div>
          {filled > 6 && (
            <small>Remove eggs or start over to choose a smaller box.</small>
          )}
          <div className="mixes">
            {Object.entries(presets).map(([name, pattern]) => (
              <button key={name} onClick={() => update(fillMix(size, name))}>
                <span>
                  {(pattern ?? [2, 0, 5]).slice(0, 3).map((k, n) => (
                    <i key={n} style={{ background: shells[k].shell[1] }} />
                  ))}
                </span>
                {name}
              </button>
            ))}
          </div>
          <div className="shell-lines">
            {shells.map((v, k) => (
              <div key={v.id}>
                <button
                  className="shell-name"
                  {...handlers(k)}
                  onClick={() => {
                    if (!suppress.current) pick(k);
                  }}
                  aria-pressed={active === k}
                >
                  <Shell kind={k} />
                  <span>
                    {v.name}
                    <small>{money(v.price)} / dozen</small>
                  </span>
                </button>
                <button
                  className="text-link"
                  disabled={!remaining}
                  aria-label={"Fill remaining with " + v.name}
                  onClick={() => adjust(k, remaining)}
                >
                  Fill
                </button>
                <Stepper
                  label={v.id + " eggs"}
                  value={counts[k]}
                  disableMinus={!counts[k]}
                  disablePlus={!remaining}
                  onChange={(amount) => adjust(k, amount)}
                />
              </div>
            ))}
          </div>
          <small>
            Each mix replaces the tray. Prices are prorated and rounded once per
            box.
          </small>
        </div>
        <div className="studio-preview">
          <div className="packing" style={{ "--wrap": wraps[options.wrap][1] }}>
            <div className="packing-head">
              <strong>
                {filled} of {size} filled
              </strong>
              <button
                className="text-link"
                onClick={() => {
                  update(Array(size).fill(null));
                  setOptions(blank);
                  setEditing(-1);
                }}
              >
                Start over
              </button>
            </div>
            {!closed && (
              <>
                <div className="palette">
                  {shells.map((v, k) => (
                    <button
                      key={k}
                      {...handlers(k)}
                      aria-pressed={active === k}
                      aria-label={"Select " + v.name}
                      onClick={() => {
                        if (!suppress.current) {
                          pick(k);
                          move(null);
                        }
                      }}
                    >
                      <Shell kind={k} />
                    </button>
                  ))}
                </div>
                <p>
                  {moving === -1
                    ? "Select a packed egg."
                    : moving !== null
                      ? "Choose a destination to move or swap."
                      : shells[active].name +
                        " · Drag or tap to fill. Tap an egg to remove it."}
                </p>
              </>
            )}
            <div ref={box} className={"case" + (closed ? " sealed" : "")}>
              <div
                className={"tray " + (size === 6 ? "half" : "")}
                inert={closed}
              >
                {slots.map((k, i) => (
                  <button
                    type="button"
                    key={i}
                    className="cup"
                    data-cup={i}
                    aria-label={
                      "Spot " +
                      (i + 1) +
                      ", " +
                      (k === null ? "empty" : shells[k].name)
                    }
                    data-over={target === i || moving === i}
                    {...handlers(k, i)}
                    onClick={() => tap(i)}
                  >
                    {k !== null && <Shell key={k} kind={k} />}
                  </button>
                ))}
              </div>
              {closed && (
                <>
                  <Lid design={design} />
                  <span className="spark" aria-hidden="true">
                    ✦
                  </span>
                </>
              )}
            </div>
            <div className="packing-head" role="status">
              <strong>
                {remaining
                  ? remaining + " more to fill"
                  : closed
                    ? "All packed and ready!"
                    : "Box complete"}
              </strong>
              <h3>{money(price)}</h3>
            </div>
            <div className="edit-row">
              {closed ? (
                <button onClick={() => seal(false)}>Reopen box</button>
              ) : (
                <>
                  <button
                    disabled={!filled}
                    onClick={() => move(moving === null ? -1 : null)}
                  >
                    {moving === null ? "Move an egg" : "Cancel move"}
                  </button>
                  {item && (
                    <button
                      onClick={() => {
                        move(null);
                        seal(true);
                      }}
                    >
                      Close lid
                    </button>
                  )}
                </>
              )}
              <button disabled={!item} onClick={save}>
                {editing < 0 ? "Save carton" : "Update saved carton"}
              </button>
            </div>
            <button
              className="primary"
              disabled={!item}
              onClick={() => {
                seal(true);
                send(item);
              }}
            >
              Add custom box to cart <span>+</span>
            </button>
            <div role="status">{feedback}</div>
          </div>
          <div className="customize">
            <div className="packing-head"><h3>Make it yours</h3><Preview design={design}/></div>
            <div className="swatches">
              {wraps.map(([name, hex], i) => (
                <button
                  key={name}
                  aria-label={name}
                  title={name}
                  aria-pressed={options.wrap === i}
                  style={{ background: hex }}
                  onClick={() => setOptions({ ...options, wrap: i })}
                />
              ))}
              <span>{wraps[options.wrap][0]}</span>
            </div>
            <label>
              Carton name
              <input
                value={options.label}
                maxLength={32}
                placeholder="My breakfast box"
                onChange={(e) =>
                  setOptions({ ...options, label: e.target.value })
                }
              />
            </label>
            <label>
              Gift note
              <input
                value={options.message}
                maxLength={64}
                placeholder="Made with a little sunshine"
                onChange={(e) =>
                  setOptions({ ...options, message: e.target.value })
                }
              />
            </label>
            <div className="studio-pills">
              {stamps.map((name, i) => (
                <button
                  key={name}
                  aria-pressed={options.sticker === i}
                  onClick={() => setOptions({ ...options, sticker: i })}
                >
                  {name}
                </button>
              ))}
            </div>
            {!closed && <Lid design={design} />}
          </div>
        </div>
      </div>
      {saved.length > 0 && (
        <div className="saved-boxes">
          <h3>My cartons</h3>
          {saved.map((d, i) => {
            const product = designItem(d);
            return (
              <div key={i}>
                <Lid design={d} />
                <span>
                  {product.description} · {money(product.price)}
                </span>
                <button
                  onClick={() => {
                    setEditing(i);
                    setOptions(d);
                    update(d.slots);
                    box.current.scrollIntoView?.({ block: "center" });
                  }}
                >
                  Edit
                </button>
                <button onClick={() => send(product)}>Reorder</button>
                <button
                  onClick={() => {
                    saveList(
                      saved.filter((_, n) => n !== i),
                      "Carton removed.",
                    );
                    setEditing(-1);
                  }}
                >
                  Delete
                </button>
              </div>
            );
          })}
        </div>
      )}
      {drag && (
        <div
          className="ghost-egg"
          style={{ left: drag.x, top: drag.y }}
          aria-hidden="true"
        >
          <Shell kind={drag.kind} />
        </div>
      )}
    </section>
  );
}
