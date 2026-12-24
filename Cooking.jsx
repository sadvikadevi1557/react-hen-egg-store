import React, { useState, useEffect, useRef } from "react";
import { scaledIngredients, cartonMix, quote, priceBox } from "./planning";
import { money } from "./store";
import { capacities } from "./commerce";
import { Stepper, useCart } from "./Cart";

function Timer() {
  const [duration, setDuration] = useState(300);
  const [left, setLeft] = useState(300);
  const [end, setEnd] = useState(null);
  useEffect(() => {
    if (!end) return;
    function tick() {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(remaining);
      if (!remaining) setEnd(null);
    }
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [end]);
  function reset(seconds) {
    setEnd(null);
    setDuration(seconds);
    setLeft(seconds);
  }
  return (
    <div className="egg-clock">
      <label>
        Timer{" "}
        <select
          aria-label="Timer duration"
          value={duration}
          onChange={(e) => reset(+e.target.value)}
        >
          {[30, 60, 120, 180, 300, 480, 600, 900, 1080, 1200, 1320, 1800].map(
            (n) => (
              <option value={n} key={n}>
                {n < 60 ? "30 sec" : n / 60 + " min"}
              </option>
            ),
          )}
        </select>
      </label>
      <b role="timer">
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
      </b>
      <button
        disabled={!left}
        onClick={() => setEnd(end ? null : Date.now() + left * 1000)}
      >
        {end ? "Pause" : left === duration ? "Start" : "Resume"}
      </button>
      <button onClick={() => reset(duration)}>Reset</button>
      <span role="status">{!left ? "Time’s up!" : ""}</span>
    </div>
  );
}
function StepArt({ step, recipe, Plate }) {
  if (step >= recipe.steps.length - 1) return <Plate id={recipe.id} />;
  const text = recipe.steps[step];
  const whisk = /whisk|beat|stir in/i.test(text);
  const boil = /boil|saucepan|simmer/i.test(text);
  return (
    <svg
      role="img"
      aria-label={
        whisk
          ? "Mixing bowl and whisk"
          : boil
            ? "Eggs in a saucepan"
            : "Cooking pan"
      }
      viewBox="0 0 240 140"
    >
      <circle fill="#ffebaf" cx="120" cy="70" r="69" />
      <ellipse fill="#cb9d51" opacity=".36" cx="120" cy="124" rx="76" ry="7" />
      {!whisk && (
        <path
          d="M165 83L224 52"
          stroke="#754928"
          strokeWidth="16"
          strokeLinecap="round"
        />
      )}
      <path
        fill={whisk ? "#9ecfc1" : "#234736"}
        d="M42 66H198Q192 125 144 125H96Q48 125 42 66"
      />
      <ellipse
        cx="120"
        cy="66"
        rx="78"
        ry="23"
        fill={boil ? "#96c9ce" : "#ffbc19"}
        stroke="#375641"
        strokeWidth="6"
      />
      {whisk ? (
        <g
          className="whisk"
          fill="none"
          stroke="#375641"
          strokeWidth="4"
          strokeLinecap="round"
        >
          <path d="M144 37Q80 53 113 76Q135 85 144 37L173 9M144 37L113 76" />
          <path d="M149 33L173 9" stroke="#a8582b" strokeWidth="11" />
        </g>
      ) : boil ? (
        <g fill="#fffaf0">
          <ellipse cx="94" cy="63" rx="19" ry="23" />
          <ellipse cx="143" cy="61" rx="19" ry="25" />
        </g>
      ) : (
        <g
          fill={
            /tomato/i.test(text)
              ? "#db5832"
              : /spinach/i.test(text)
                ? "#528b42"
                : "#fff3a2"
          }
        >
          <ellipse cx="95" cy="66" rx="24" ry="12" />
          <ellipse cx="144" cy="65" rx="19" ry="10" />
        </g>
      )}
      {[0, 1, 2].map((n) => (
        <circle
          key={n}
          className="cook-dot"
          style={{ animationDelay: -n * 0.45 + "s" }}
          cx={68 + n * 42}
          cy="46"
          r="5"
          fill="#fff9ef"
        />
      ))}
    </svg>
  );
}
function Steps({ recipe, servings, setServings, close, Plate }) {
  const ref = useRef(null);
  const [step, go] = useState(0);
  const [checked, check] = useState([]);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  const done = step === recipe.steps.length;
  return (
    <dialog
      className="detail guide-modal cook"
      ref={ref}
      onCancel={close}
      aria-labelledby="cook-name"
    >
      <button className="close" aria-label="Exit cooking mode" onClick={close}>
        ×
      </button>
      <div className="eyebrow">Cooking mode · {recipe.minutes} min</div>
      <h2 id="cook-name">{recipe.name}</h2>
      <div className="packing-head">
        Servings{" "}
        <Stepper
          label="cooking servings"
          value={servings}
          disableMinus={servings === 1}
          disablePlus={servings === 8}
          onChange={(n) => {
            setServings(servings + n);
            check([]);
          }}
        />
      </div>
      <details>
        <summary>
          Ingredients · {checked.length}/{recipe.ingredients.length + 1}
        </summary>
        {scaledIngredients(recipe, servings).map((s, i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={checked.includes(i)}
              onChange={() =>
                check(
                  checked.includes(i)
                    ? checked.filter((k) => k !== i)
                    : [...checked, i],
                )
              }
            />{" "}
            {s}
          </label>
        ))}
      </details>
      <div key={step} className="step-art">
        <StepArt step={step} recipe={recipe} Plate={Plate} />
      </div>
      <progress value={step + 1} max={recipe.steps.length} />
      <div aria-live="polite">
        <strong>
          {done
            ? "Breakfast is ready!"
            : "Step " + (step + 1) + " of " + recipe.steps.length}
        </strong>
        <p>
          {done
            ? "Enjoy your " + recipe.name.toLowerCase() + "."
            : recipe.steps[step]}
        </p>
      </div>
      <Timer />
      <div className="packing-head">
        <button
          className="text-link"
          disabled={!step}
          onClick={() => go(step - 1)}
        >
          ← Previous
        </button>
        <button
          className="primary"
          onClick={() => (done ? close() : go(step + 1))}
        >
          {done
            ? "Done"
            : step === recipe.steps.length - 1
              ? "Finish"
              : "Next step →"}
        </button>
      </div>
    </dialog>
  );
}
export function useLocalList(key) {
  const [items, set] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {}
  }, [items, key]);
  return [items, set];
}
const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export function CookActions({
  recipe,
  servings,
  setServings,
  Plate,
  favorites,
  setFavorites,
  week,
  setWeek,
}) {
  const [open, show] = useState(false);
  const [share, setShare] = useState("");
  const [day, setDay] = useState(0);
  const favorite = favorites.includes(recipe.id);
  async function copy() {
    const link = new URL("/", location.origin);
    link.searchParams.set("recipe", recipe.id);
    link.hash = "recipes";
    try {
      await navigator.clipboard.writeText(link.href);
      setShare("Recipe link copied.");
    } catch {
      setShare(link.href);
    }
  }
  return (
    <div className="cook-actions">
      <button className="primary" onClick={() => show(true)}>
        Let’s cook →
      </button>
      <button
        aria-pressed={favorite}
        onClick={() =>
          setFavorites(
            favorite
              ? favorites.filter((id) => id !== recipe.id)
              : [...favorites, recipe.id],
          )
        }
      >
        {favorite ? "♥ Saved" : "♡ Save recipe"}
      </button>
      <button onClick={copy}>Copy link</button>
      {share && <small role="status">{share}</small>}
      <div>
        <select
          aria-label="Breakfast day"
          value={day}
          onChange={(e) => setDay(+e.target.value)}
        >
          {days.map((d, i) => (
            <option key={d} value={i}>
              {d}
            </option>
          ))}
        </select>
        <button
          onClick={() => {
            const next = week.slice();
            next[day] = { id: recipe.id, servings };
            setWeek(next);
            setDay((day + 1) % 7);
          }}
        >
          {week[day] ? "Replace breakfast" : "Add to week"}
        </button>
      </div>
      {open && (
        <Steps
          {...{ recipe, servings, setServings, Plate }}
          close={() => show(false)}
        />
      )}
    </div>
  );
}
export function Week({ week, setWeek, recipes, choose, VarietySelect }) {
  const { eggs, dispatch, openCart } = useCart();
  const [kind, pick] = useState(0);
  const entries = days
    .map((day, i) => ({
      day,
      i,
      recipe: recipes.find((r) => r.id === week[i]?.id),
      n: week[i]?.servings,
    }))
    .filter((e) => e.recipe && Number.isInteger(e.n) && e.n >= 1 && e.n <= 8);
  const demand = entries.reduce((n, e) => n + e.recipe.eggs * e.n, 0);
  const cartons = cartonMix(Math.max(0, demand - eggs));
  const box = quote({ kind, frequency: 0, cartons });
  const extra = eggs + box.eggs - demand;
  const ideas = recipes.filter((r) => r.eggs <= extra);
  if (!demand && !eggs) return null;
  return (
    <div className="week">
      <h3>{demand ? "Your breakfast week" : "Cook from your cart"}</h3>
      {entries.map(({ day, i, recipe, n }) => (
        <div key={day} className="packing-head">
          <button onClick={() => choose(recipe.id, n)}>
            {day} · {recipe.name} × {n}
          </button>
          <button
            className="text-link"
            onClick={() => {
              const next = week.slice();
              next[i] = null;
              setWeek(next);
            }}
          >
            Remove
          </button>
        </div>
      ))}
      <p>
        {demand ? demand + " eggs planned · " : ""}
        {eggs} in cart{box.eggs ? " · " + box.label + " needed" : ""}
      </p>
      {!!box.eggs && (
        <>
          <VarietySelect label="Weekly carton" value={kind} onChange={pick} />
          <button
            className="primary"
            onClick={() => {
              for (const size of capacities)
                for (let n = 0; n < cartons[size]; n++)
                  dispatch({ type: "add", item: priceBox(size, kind) });
              openCart();
            }}
          >
            Add {box.eggs} for the week · {money(box.subtotal)}
          </button>
        </>
      )}
      {!!ideas.length && (
        <div className="studio-pills">
          <strong>
            {extra} {demand ? "extra" : "available"} · Try one serving
          </strong>
          {ideas.map((r) => (
            <button key={r.id} onClick={() => choose(r.id, 1)}>
              {r.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
