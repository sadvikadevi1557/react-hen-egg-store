import React, { useState, useRef } from "react";
import { assortment as varieties, shellPattern } from "./store";
import { capacities } from "./commerce";
import { consumption, quote, schedules, cartonMix } from "./planning";
import { money } from "./store";
import { Stepper } from "./Cart";
import Calendar from "./Calendar";
import {today,validDay,plusDays} from "./dates";
import { Egg } from "./Egg";

export function VarietySelect({ value, onChange, label = "Egg variety" }) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {varieties.map((v, i) => (
          <option key={v.id} value={i}>
            {v.name} · {money(v.price)} / dozen
          </option>
        ))}
      </select>
    </label>
  );
}

function Calculator({ apply }) {
  const [people, setPeople] = useState("3");
  const [rate, setRate] = useState("4");
  const [kind, setKind] = useState(0);
  const result = consumption(Number(people), Number(rate), kind);
  return (
    <div className="calculator">
      <div>
        <div className="eyebrow">
          <span />
          Egg consumption calculator
        </div>
        <h2>How many eggs?</h2>
        <p>Estimate a week of breakfasts, baking and everything in between.</p>
        <div className="number-pair">
          <label className="field">
            People at home
            <input
              type="number"
              min="1"
              max="12"
              value={people}
              onChange={(e) => setPeople(e.target.value)}
            />
          </label>
          <label className="field">
            Eggs each per week
            <input
              type="number"
              min="1"
              max="14"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
            />
          </label>
        </div>
        <VarietySelect value={kind} onChange={setKind} />
      </div>
      <div className="estimate">
        <svg className="pair-art" viewBox="0 0 190 150" aria-hidden="true">
          <ellipse cx="97" cy="126" rx="84" ry="11" fill="#153c27" />
          <Egg kind={shellPattern(varieties[kind])[0]} x={68} y={70} angle={-17} />
          <Egg kind={shellPattern(varieties[kind])[1]} x={119} y={84} angle={30} size={0.92} />
        </svg>
        <div role="status">
          {result ? (
            <>
              <small>Weekly household use</small>
              <h3>
                {result.weekly} {result.weekly === 1 ? "egg" : "eggs"}
              </h3>
              <p>{result.label} per week</p>
              <p>
                {result.eggs - result.weekly
                  ? result.eggs - result.weekly + " extra each week"
                  : "Exact fit"}
              </p>
              <div className="cost-row">
                Monthly estimate <b>{money(result.regular)}</b>
              </div>
              <small>
                Regular carton prices, averaged over 52 weekly purchases a year.
              </small>
            </>
          ) : (
            <p>
              Enter whole numbers for 1–12 people and 1–14 eggs per person each
              week.
            </p>
          )}
        </div>
        <button
          className="primary"
          disabled={!result}
          onClick={() => apply(result.plan)}
        >
          Use this weekly mix <span>↓</span>
        </button>
      </div>
    </div>
  );
}

function SavedPlan({ saved, edit, toggle, remove }) {
  const cost = quote(saved);
  return (
    <div className="saved-plan">
      <div>
        <h3>My demo plan · {saved.paused ? "Paused" : "Active"}</h3>
        <p>
          {varieties[saved.kind].name} · {cost.label} ·{" "}
          {schedules[saved.frequency].name}
        </p>
        <p>
          {money(cost.delivery)} per delivery ·{" "}
          {saved.paused
            ? "No deliveries while paused"
            : money(cost.monthly) + " per month on average"}
        </p>
      </div>
      <div className="plan-actions">
        <button className="text-link" onClick={edit}>
          Edit plan
        </button>
        <button className="text-link" onClick={toggle}>
          {saved.paused ? "Resume" : "Pause"}
        </button>
        <button className="text-link" onClick={remove}>
          Cancel plan
        </button>
      </div>
    </div>
  );
}

export default function Planner({ selection }) {

  const [saved, setSaved] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem("yolkfolk.plan.v1"));
      if (!data) return null;
      const kind = varieties.findIndex(v => v.id === data.id);
      if (kind < 0 || !Number.isInteger(data.frequency) || !schedules[data.frequency] ||
          !capacities.every(s => Number.isInteger(data.cartons[s]) && data.cartons[s]>=0 && data.cartons[s]<=12)) return null;
      return {kind, start:validDay(data.start)?data.start:plusDays(today(),1),skips:Array.isArray(data.skips)?data.skips.filter(validDay):[], cartons:data.cartons, frequency:data.frequency, paused:!!data.paused};
    } catch { return null; }
  });
  const [draft, setDraft] = useState(saved ?? {kind:0,frequency:0,cartons:cartonMix(12)});
  React.useEffect(() => {
    try {
      localStorage.setItem("yolkfolk.plan.v1", JSON.stringify(saved && {...saved, id:varieties[saved.kind].id}));
    } catch { /* Storage may be disabled. */ }
  }, [saved]);
  React.useEffect(() => {
    if (!selection) return;
    const kind = varieties.findIndex(v => v.id === (selection.baseId ?? selection.id));
    setDraft({kind, cartons:cartonMix(selection.size ?? 12), frequency:0});
    setMessage("Planning " + selection.name);
  }, [selection]);
  const [message, setMessage] = useState("");
  const heading = useRef(null);
  const cost = quote(draft);
  const start = draft.start ?? plusDays(today(),1);
  const valid = validDay(start) && (start>=today()||start===saved?.start);
  function update(changes) {
    setDraft((current) => ({ ...current, ...changes }));
    setMessage("");
  }
  function load(plan) {
    update(plan);
    heading.current.focus({ preventScroll: true });
    heading.current.scrollIntoView({ block: "start" });
  }
  return (
    <section id="planner" className="planning" aria-label="Egg planning">
      <div className="wrap">
        <Calculator apply={load} />
        <div id="subscription">
          <div className="eyebrow">
            <span />
            Demo subscription planner
          </div>
          <h2 tabIndex={-1} ref={heading}>
            Set your rhythm.
          </h2>
          <p>
            Plan repeat deliveries. Save one demo plan in this browser.
            No orders or charges.
          </p>
          <div className="plan-grid">
            <div>
              <div className="number-pair">
                <VarietySelect
                  label="Plan variety"
                  value={draft.kind}
                  onChange={(kind) => update({ kind })}
                />
                <label className="field">
                  Delivery schedule
                  <select
                    value={draft.frequency}
                    onChange={(e) =>
                      update({ frequency: Number(e.target.value) })
                    }
                  >
                    {schedules.map((s, i) => (
                      <option key={s.name} value={i}>
                        {s.name} · {s.discount}% off
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="field delivery-date">First delivery
                <input type="date" min={saved?.start===start && start<today()?start:today()} value={start} onChange={e=>update({start:e.target.value})}/>
              </label>
              {capacities.map((size) => (
                <div className="choice" key={size}>
                  <svg
                    viewBox="-52 -62 104 124"
                    width="32"
                    height="42"
                    aria-hidden="true"
                  >
                    <Egg kind={shellPattern(varieties[draft.kind])[capacities.indexOf(size)]} />
                  </svg>
                  <strong>{size}-egg cartons</strong>
                  <Stepper
                    label={size + "-egg cartons"}
                    value={draft.cartons[size]}
                    disableMinus={!draft.cartons[size]}
                    disablePlus={draft.cartons[size] >= 12}
                    onChange={(delta) =>
                      update({
                        cartons: {
                          ...draft.cartons,
                          [size]: draft.cartons[size] + delta,
                        },
                      })
                    }
                  />
                </div>
              ))}
            </div>
            <div className="plan-bill">
              <div role="status">
                <h3>{cost.eggs} eggs per delivery</h3>
                <div className="cost-row">
                  Regular price <b>{money(cost.subtotal)}</b>
                </div>
                <div className="cost-row">
                  Demo savings <b>−{money(cost.savings)}</b>
                </div>
                <div className="cost-row">
                  Per delivery <b>{money(cost.delivery)}</b>
                </div>
                <div className="cost-row">
                  Monthly average <h3>{money(cost.monthly)}</h3>
                </div>
                <small>
                  {schedules[draft.frequency].deliveries} deliveries per year,
                  averaged over 12 months.
                </small>
              </div>
              <button
                className="primary"
                disabled={!cost.eggs||!valid}
                onClick={() => {
                  setSaved({ ...draft,start,skips:saved?.start===start&&saved.frequency===draft.frequency?saved.skips:[], paused: saved?.paused ?? false });
                  setMessage(
                    saved
                      ? "Demo plan updated."
                      : "Demo plan saved.",
                  );
                }}
              >
                {!cost.eggs
                  ? "Choose a carton"
                  : saved
                    ? "Update demo plan"
                    : "Save demo plan"}
              </button>
            </div>
          </div>
          <p role="status" className="plan-message">
            {message}
          </p>
          {saved && <Calendar key={saved.start+"-"+saved.frequency} plan={saved} change={setSaved}/>}
          {saved && (
            <SavedPlan
              saved={saved}
              edit={() => load(saved)}
              toggle={() => {
                setSaved({ ...saved, paused: !saved.paused });
                setMessage(
                  saved.paused ? "Demo plan resumed." : "Demo plan paused.",
                );
              }}
              remove={() => {
                setSaved(null);
                setMessage("Demo plan canceled.");
              }}
            />
          )}
        </div>
      </div>
    </section>
  );
}
