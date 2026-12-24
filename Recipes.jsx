import React, { useState } from "react";
import {

  scaledIngredients,
  cartonMix,
  quote,
  priceBox,
} from "./planning";
import { capacities } from "./commerce";
import { money } from "./store";
import { useCart, Stepper } from "./Cart";
import {CookActions,Week,useLocalList} from "./Cooking";
import { VarietySelect } from "./Planner";

function Plate({ id }) {
  return (
    <svg viewBox="0 0 130 126" aria-hidden="true" className="plate">
      <ellipse cx="67" cy="70" rx="59" ry="55" fill="#825531" opacity=".22" />
      <circle
        cx="64"
        cy="61"
        r="57"
        fill="#fffdf2"
        stroke="#e4d3ad"
        strokeWidth="3"
      />
      <circle
        cx="64"
        cy="61"
        r="48"
        fill="#f3ebd7"
        stroke="#537958"
        strokeWidth="2"
        strokeDasharray="3 5"
      />
      <g transform="rotate(-20 64 61)">
        {id === "sunny" && <><ellipse cx="65" cy="62" rx="45" ry="38" fill="ivory" stroke="#cf903c" strokeWidth="3"/><circle cx="69" cy="56" r="21" fill="#ffb012"/></>}
        {id === "boiled" && [46,85].map(x => <g key={x}><ellipse cx={x} cy="60" rx="21" ry="32" fill="ivory" stroke="#e4cfab" strokeWidth="2"/><circle cx={x} cy="66" r="14" fill="#ffb929"/></g>)}
        {id === "omelette" && (
          <>
            <path
              d="M21 72Q27 13 80 29Q105 36 106 73Q94 89 75 81Q52 89 21 72"
              fill="#db7a1c"
            />
            <path
              d="M21 67C23 11 105 10 106 67Q93 79 76 71Q42 82 21 67"
              fill="#ffc425"
            />
            <path
              d="M32 56Q45 30 71 36"
              stroke="#ffea87"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
          </>
        )}
        {id === "toast" && (
          <>
            <rect
              x="31"
              y="24"
              width="66"
              height="78"
              rx="14"
              fill="#e6a556"
              stroke="#985422"
              strokeWidth="6"
            />
            {[0, 1, 2].map((n) => (
              <g
                key={n}
                transform={`translate(${n % 2 ? 74 : 55} ${38 + n * 23})`}
              >
                <ellipse rx="25" ry="17" fill="ivory" stroke="#f0e6cf" />
                <circle r="11" fill="#ffb922" />
              </g>
            ))}
          </>
        )}
        {id === "scramble" &&
          Array.from({ length: 26 }, (_, i) => (
            <ellipse
              key={i}
              cx={39 + ((i * 37) % 54)}
              cy={36 + ((i * 19) % 51)}
              rx="13"
              ry="10"
              fill={["#ee9311", "#ffd348", "#ffea89"][i % 3]}
            />
          ))}
        {id === "frittata" && (
          <>
            <path
              d="M64 61L103 48A42 42 0 1 0 101 81Z"
              fill="#ffc747"
              stroke="#c57326"
              strokeWidth="5"
            />
            <path d="M73 61L108 53L108 74Z" fill="#ffd858" />
          </>
        )}
        {Array.from({ length: 10 }, (_, i) => (
          <ellipse
            key={i}
            cx={36 + ((i * 17) % 54)}
            cy={39 + ((i * 13) % 42)}
            rx={id === "frittata" ? 7 : 4}
            ry={id === "frittata" ? 4 : 2}
            fill={i % 2 ? "#356536" : "#75a139"}
          />
        ))}
        {id === "scramble" &&
          [38, 64, 86].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy={i === 1 ? 86 : 50}
              r="9"
              stroke="#b7381d"
              strokeWidth="3"
              fill="#f96237"
            />
          ))}
      </g>
    </svg>
  );
}

function RecipeDetails({ recipe, initial, ...tools }) {
  const [servings, setServings] = useState(initial);
  const [kind, setKind] = useState(0);
  const { dispatch, openCart, eggs } = useCart();
  const [useExisting, setUseExisting] = useState(true);
  const needed = recipe.eggs * servings;
  const missing = Math.max(0, needed - (useExisting ? eggs : 0));
  const cartons = cartonMix(missing);
  const box = quote({ kind, cartons, frequency: 0 });
  function add() {
    for (const size of capacities) {
      for (let n = 0; n < cartons[size]; n++)
        dispatch({ type: "add", item: priceBox(size, kind) });
    }
    openCart();
  }
  return (
    <div className="recipe-card">
      <div className="packing-head">
        <h3>{recipe.name}</h3>
        <span>
          {recipe.minutes} min · {recipe.level}
        </span>
      </div>
      <div className="choice">
        <strong>Servings</strong>
        <Stepper
          value={servings}
          label="servings"
          disableMinus={servings === 1}
          disablePlus={servings === 8}
          onChange={(delta) => setServings(servings + delta)}
        />
      </div>
      <CookActions {...tools} {...{recipe, servings, setServings, Plate}}/>
      <div className="recipe-columns">
        <div>
          <h4>Ingredients</h4>
          <ul aria-live="polite">
            {scaledIngredients(recipe, servings).map((text, i) => (
              <li key={i}>{text}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Method</h4>
          <ol>
            {recipe.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
      <div className="recipe-buy">
        <VarietySelect
          label="Eggs for this recipe"
          value={kind}
          onChange={setKind}
        />
        {eggs > 0 && <label><input type="checkbox" checked={useExisting}
          onChange={e => setUseExisting(e.target.checked)} /> Count the {eggs} eggs in my cart</label>}
        <p role="status">
          Recipe needs {needed} {needed === 1 ? "egg" : "eggs"}. {missing ? "Sold in full cartons · " + box.label : "You have enough eggs."}
          {box.eggs > missing ? " (" + (box.eggs - missing) + " extra)" : ""}.
        </p>
        <button className="primary" onClick={add}>
          {missing ? "Add "+box.eggs+" eggs to cart · "+money(box.subtotal) : "View demo cart"}
        </button>
        <small>
          Only hen eggs are added. Other ingredients are for the recipe.
        </small>
      </div>
    </div>
  );
}

export default function Recipes({ request }) {
  const [attempt, retry] = useState(0);
  const [data, setData] = useState(null);
  React.useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    fetch("/recipes.json", { signal })
      .then(response => {
        if (!response.ok) throw Error("Recipe request failed");
        return response.json();
      })
      .then(list => {
        if (!Array.isArray(list) || !list.length || !list.every(r =>
          r?.id && r.name && Number.isFinite(r.eggs) && Array.isArray(r.steps) &&
          Array.isArray(r.ingredients) && r.ingredients.every(Array.isArray)))
          throw Error("Invalid recipes");
        if (!signal.aborted) setData(list);
      })
      .catch(() => { if (!signal.aborted) setData(false); });
    return () => controller.abort();
  }, [attempt]);
  if (data) return <RecipeFinder recipes={data} request={request} />;
  return <section id="recipes" className="wrap recipes">
    {data === null ? <p role="status">Loading recipes…</p> :
      <div role="alert">Recipes couldn’t load. <button className="text-link"
        onClick={() => { setData(null); retry(n => n + 1); }}>Try again</button></div>}
  </section>;
}

function RecipeFinder({ recipes, request }) {
  const [time, setTime] = useState(30);
  const [level, setLevel] = useState("All");
  const [favorites,setFavorites]=useLocalList("yolkfolk.recipes.v1");
  const [week,setWeek]=useLocalList("yolkfolk.week.v1");
  const [onlySaved,showSaved]=useState(false);
  const [initial,start]=useState({n:2,id:0});
  const [selected, setSelected] = useState(()=>new URLSearchParams(location.search).get("recipe")||recipes[0].id);
  function choose(id,n=2) {
    setTime(30);setLevel("All");showSaved(false);setSelected(id);
    start(old=>({n,id:old.id+1}));
    requestAnimationFrame(()=>document.querySelector(".recipe-card")?.scrollIntoView?.({block:"start"}));
  }
  React.useEffect(() => {
    if (request) {
      setTime(30);
      setLevel("All");
      showSaved(false);start(old=>({n:2,id:old.id+1}));setSelected(request.id);
    }
  }, [request]);
  const matches = recipes.filter(
    (r) => (!onlySaved||favorites.includes(r.id)) && r.minutes <= time && (level === "All" || r.level === level),
  );
  const recipe = matches.find((r) => r.id === selected) ?? matches[0];
  return (
    <section
      id="recipes"
      className="wrap recipes"
      aria-labelledby="recipes-title"
    >
      <div className="eyebrow">
        <span />
        Recipe finder
      </div>
      <h2 id="recipes-title">What's cooking?</h2>
      <button className="text-link" aria-pressed={onlySaved} onClick={()=>showSaved(!onlySaved)}>{onlySaved?"All recipes":"♥ Favorites ("+favorites.length+")"}</button>
      <Week {...{week,setWeek,recipes,choose,VarietySelect}}/>
      <div className="recipe-grid">
        <div>
          <div className="number-pair">
            <label className="field">
              Total time
              <select
                value={time}
                onChange={(e) => setTime(Number(e.target.value))}
              >
                <option value="30">Any time</option>
                <option value="10">Up to 10 min</option>
                <option value="15">Up to 15 min</option>
                <option value="20">Up to 20 min</option>
              </select>
            </label>
            <label className="field">
              Difficulty
              <select value={level} onChange={(e) => setLevel(e.target.value)}>
                <option>All</option>
                <option>Easy</option>
                <option>Medium</option>
              </select>
            </label>
          </div>
          <div className="dishes">
            {matches.map((r) => (
              <button
                key={r.id}
                aria-pressed={r === recipe}
                onClick={() => {setSelected(r.id);start({n:2,id:0});}}
              >
                <Plate id={r.id} />
                <span>
                  <strong>{r.name}</strong>
                  <small>
                    {r.minutes} min · {r.level}
                  </small>
                </span>
              </button>
            ))}
          </div>
        </div>
        {recipe ? (
          <RecipeDetails key={recipe.id+initial.id} recipe={recipe} initial={initial.n} {...{week,setWeek,favorites,setFavorites}} />
        ) : (
          <div className="empty">
            <h3 role="status">No recipes match both filters.</h3>
            <button
              className="text-link"
              onClick={() => {
                showSaved(false);setTime(30);
                setLevel("All");
              }}
            >
              Show all recipes
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
