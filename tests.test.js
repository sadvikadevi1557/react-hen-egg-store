import test from "node:test";
import recipes from "./public/recipes.json" with {type:"json"};
import assert from "node:assert/strict";
import { journey, money, products, catalog, composition, shellPattern, assortment } from "./store.js";

test("egg descends past the rim of a stationary bowl and settles whole", () => {
  const before = journey(0.39),
    landed = journey(0.51);
  assert.equal(before.bowl, 0);
  assert.ok(before.y < 220);
  assert.deepEqual(
    [landed.x, landed.y, landed.crack, landed.bowl],
    [340, 269, 0, 0],
  );
  assert.equal(journey(0.55).crack, 0);
});
test("egg cracks before the omelette appears and finishes centered in pan", () => {
  assert.equal(journey(0.75).crack, 1);
  assert.equal(journey(0.75).reveal, 0);
  const end = journey(1);
  assert.deepEqual([end.pan, end.x, end.y, end.reveal], [0, 340, 308, 1]);
});
test("camera and egg motion are continuous across stage boundaries", () => {
  let previous = journey(0);
  for (let i = 1; i <= 1000; i++) {
    const frame = journey(i / 1000);
    for (const key of ["farm", "bowl", "pan", "x", "y", "spin"]) {
      assert.ok(Math.abs(frame[key] - previous[key]) < 5, key);
    }
    previous = frame;
  }
});

import { playStory } from "./storyControls.js";

function simulate(initial = 0) {
  let now = 0,
    pending,
    saved = initial,
    progress = initial / 2;
  const listeners = {};
  const win = {
    scrollY: 0,
    performance: { now: () => now },
    document: { querySelector: () => null },
    localStorage: { setItem: (_, n) => (saved = Number(n)) },
    requestAnimationFrame(fn) {
      pending = fn;
      return 1;
    },
    cancelAnimationFrame() {
      pending = null;
    },
    scrollTo(_, y) {
      this.scrollY = y;
    },
    addEventListener(k, f) {
      listeners[k] = f;
    },
    removeEventListener(k) {
      delete listeners[k];
    },
  };
  const el = {
    offsetHeight: 1000 + (2 - initial) * 400,
    firstElementChild: { offsetHeight: 1000 },
    contains: () => true,
  };
  const stop = playStory(el, initial, (p) => (progress = p), win);
  return {
    win,
    stop,
    state: () => [progress, saved, win.scrollY],
    tick(ms) {
      now += ms;
      pending?.(now);
    },
    fire(type, data = {}) {
      let blocked = false;
      listeners[type]?.({
        deltaY: 1,
        deltaX: 0,
        target: { closest: () => null },
        preventDefault() {
          blocked = true;
        },
        ...data,
      });
      return blocked;
    },
  };
}

test("one wheel burst lands at the bowl, a new gesture finishes, then manual scrolling", () => {
  const s = simulate();
  assert.ok(s.fire("wheel"));
  s.tick(2400);
  assert.equal(s.state()[0], 0);
  s.tick(1500);
  assert.ok(s.state()[0] > 0 && s.state()[0] < 0.5);
  for (let i = 0; i < 10; i++) {
    s.tick(100);
    s.fire("wheel");
  }
  assert.deepEqual(s.state(), [0.5, 1, 400]);
  s.tick(300);
  s.fire("wheel");
  s.tick(2300);
  assert.deepEqual(s.state(), [1, 2, 800]);
  assert.equal(s.fire("wheel"), false);
  s.win.scrollY = 120;
  s.fire("scroll");
  assert.deepEqual(s.state(), [1, 2, 120]);
  s.win.scrollY = 0;
  s.fire("scroll");
  assert.deepEqual(s.state(), [0, 0, 0]);
  s.fire("wheel");
  s.tick(2400);
  assert.equal(s.state()[0], 0);
  s.tick(2500);
  assert.deepEqual(s.state(), [0.5, 1, 400]);
  s.fire("wheel");
  s.tick(2300);
  assert.deepEqual(s.state(), [1, 2, 800]);
  s.stop();
});

test("a swipe cannot advance twice, and a refresh at the bowl resumes with the pan", () => {
  const s = simulate();
  s.fire("touchstart", { touches: [{ clientY: 400 }] });
  s.fire("touchmove", { touches: [{ clientY: 390 }] });
  s.tick(4900);
  s.fire("touchmove", { touches: [{ clientY: 320 }] });
  s.tick(2000);
  assert.deepEqual(s.state(), [0.5, 1, 400]);
  const resumed = simulate(s.state()[1]);
  resumed.fire("keydown", { key: "PageDown" });
  resumed.tick(2300);
  assert.deepEqual(resumed.state(), [1, 2, 400]);
});

test("mouse drag advances once and storefront scrolling stays manual", () => {
  const s = simulate();
  s.fire("pointerdown", { pointerType: "mouse", button: 0, clientY: 70 });
  s.fire("pointermove", { buttons: 1, clientY: 78 });
  s.tick(4900);
  assert.deepEqual(s.state(), [0.5, 1, 400]);
  s.win.scrollY = 1100;
  s.fire("scroll");
  assert.equal(s.fire("wheel"), false);
  s.tick(2000);
  assert.deepEqual(s.state(), [0.5, 1, 1100]);
});

test("a restored omelette stays until an actual return to the top", () => {
  const s = simulate(2);
  s.fire("scroll");
  assert.deepEqual(s.state(), [1, 2, 0]);
  assert.equal(s.fire("wheel"), false);
  s.win.scrollY = 600;
  s.fire("scroll");
  s.win.scrollY = 1;
  s.fire("scroll");
  assert.deepEqual(s.state(), [1, 2, 1]);
  s.win.scrollY = 0;
  s.fire("scroll");
  assert.deepEqual(s.state(), [0, 0, 0]);
});
test("a later gesture takes 2.25 seconds without a second opening delay", () => {
  const s = simulate();
  s.tick(3000);
  s.fire("wheel");
  s.tick(1800);
  assert.ok(s.state()[0] > 0 && s.state()[0] < 0.5);
  s.tick(450);
  assert.deepEqual(s.state(), [0.5, 1, 400]);
  s.win.scrollY = 0;
  s.fire("scroll");
  assert.deepEqual(s.state(), [0.5, 1, 0]);
});

import {
  cartReducer,
  totals,
  boxSummary,
  searchProducts,
  validate,
  slots,
} from "./commerce.js";
test("box capacity and rounding per carton", () => {
  assert.equal(boxSummary(6, [2, 2, 1]).item, null);
  assert.equal(boxSummary(6, [2, 2, 2]).price, 342);
  assert.equal(boxSummary(12, [0, 12, 0]).price, 575);
  assert.equal(boxSummary(24, [0, 0, 24]).price, 1650);
  for (const counts of [
    [1, 1, 5],
    [0, 7, -1],
    [1.5, 1.5, 3],
  ])
    assert.throws(() => boxSummary(6, counts), RangeError);
});
test("cart merges identical mixes and calculates carton, egg and cent totals", () => {
  const a = boxSummary(6, [3, 3, 0]).item,
    b = boxSummary(6, [0, 3, 3]).item;
  const lines = [a, b, a, products[0]].reduce(
    (state, item) => cartReducer(state, { type: "add", item }),
    [],
  );
  assert.equal(lines.length, 3);
  assert.equal(lines[0].qty, 2);
  assert.deepEqual(totals(lines), { count: 4, eggs: 30, cents: 1612 });
  const next = cartReducer(lines, { type: "decrease", id: a.id });
  assert.equal(next[0].qty, 1);
  assert.equal(lines[0].qty, 2);
  assert.equal(cartReducer(next, { type: "decrease", id: a.id }).length, 2);
  assert.equal(cartReducer(lines, { type: "remove", id: a.id }).length, 2);
  assert.deepEqual(cartReducer(lines, { type: "clear" }), []);
  assert.equal(money(totals(lines).cents), "$16.12");
});
test("multi-word search and sorting leave featured order unchanged", () => {
  assert.deepEqual(
    searchProducts({ query: "  WHiTe pearl ", color: "white", budget: 600 }),
    [products[1]],
  );
  assert.equal(searchProducts({ sort: "high" })[0].id, "cocoa");
  assert.equal(products[0].id, "brown");
});
test("invalid pickup data never passes checkout", () => {
  assert.deepEqual(
    Object.keys(validate({ name: "  ", email: "a@b", slot: "invalid" })),
    ["name", "email", "slot"],
  );
  assert.deepEqual(
    validate({ name: "Robin", email: "r@example.com", slot: slots[1] }),
    {},
  );
});

import {
  cartonMix,
  consumption,
  quote,
  scaledIngredients,

} from "./planning.js";
test("weekly consumption minimizes extra eggs and uses the fewest boxes", () => {
  assert.deepEqual(cartonMix(37), { 6: 1, 12: 1, 24: 1 });
  const result = consumption(3, 5, 0);
  assert.equal(result.weekly, 15);
  assert.equal(result.eggs, 18);
  assert.equal(result.regular, 4225);
  assert.equal(consumption(0, 1, 0), null);
  assert.equal(consumption(2, 2.5, 0), null);
  assert.equal(consumption(12, 14, 1).eggs, 168);
  for (let n = 1; n <= 168; n++) {
    const { eggs } = quote({ kind: 2, cartons: cartonMix(n), frequency: 0 });
    assert.ok(eggs >= n && eggs - n < 6);
  }
});
test("schedule discounts round to cents per delivery before annual averaging", () => {
  const plan = { kind: 0, cartons: cartonMix(12) };
  const costs = [0, 1, 2].map((frequency) => quote({ ...plan, frequency }));
  assert.deepEqual(
    costs.map((c) => c.savings),
    [65, 52, 33],
  );
  assert.deepEqual(
    costs.map((c) => c.monthly),
    [2535, 1296, 617],
  );
});
test("recipe quantities scale without changing the recipe", () => {
  const toast = recipes.find((r) => r.id === "toast");
  assert.deepEqual(scaledIngredients(toast, 3), [
    "3 hen eggs",
    "3 slices of bread",
    "3 tbsp Greek yogurt",
    "3 tsp chopped dill",
  ]);
  assert.equal(scaledIngredients(toast, 1)[0], "1 hen egg");
});

test("Pearl & Meadow filters as mixed and totals all three sizes", () => {
  const cartons = searchProducts({color: "mixed", query: "pearl meadow", size: "all"})
    .filter(item => (item.baseId ?? item.id) === "pearl-meadow");
  assert.equal(cartons.length, 3);
  for (const item of cartons) {
    const half = (item.size ?? 12) / 2;
    assert.equal(composition(item), half+" white · "+half+" blue");
    const eggs = item.size ?? 12;
    assert.deepEqual(totals([{item, qty: 1}]), {count: 1, eggs, cents: eggs * 700 / 12});
  }
});

test("every package has six repeating shells, a unique URL and a matching plan", () => {
  assert.equal(new Set(catalog.map(p=>p.id)).size,57);
  for (const item of catalog) {
    const kind = assortment.findIndex(p=>p.id===(item.baseId??item.id));
    const size = item.size??12;
    assert.equal(shellPattern(item).length,6);
    assert.equal(composition(item).split(" · ").reduce((sum,s)=>sum+parseInt(s),0),size);
    assert.equal(quote({kind,cartons:cartonMix(size),frequency:0}).subtotal,item.price);
  }
});

import {blank,designItem,fillMix,place,recommend} from "./studio.js";
test("custom designs preserve layout, personalization and prices",()=>{
  const slots=fillMix(6,"Rainbow");
  const a=designItem({...blank,slots,label:"Ada"});
  const b=designItem({...blank,slots:place(slots,1,slots[0],0),label:"Ada"});
  assert.notEqual(a.id,b.id);
  assert.equal(a.price,b.price);
  assert.equal(a.price,400);
  assert.notEqual(a.id,designItem({...blank,slots,label:"Jo"}).id);
  assert.equal(designItem({...blank,slots:Array(6).fill(null)}),null);
  assert.equal(designItem({...blank,slots,wrap:7}),null);
  assert.equal(designItem({...blank,slots:fillMix(12,"Budget")}).price,575);
});
test("empty slots accept new eggs and occupied ones only allow swaps",()=>{
  assert.deepEqual(place([null,1],0,2),[2,1]);
  assert.deepEqual(place([0,1],1,2),[0,1]);
  assert.deepEqual(place([0,1],1,0,0),[1,0]);
});
test("quiz stays within each price range for every answer combination",()=>{
  for(let h=0;h<4;h++) for(let p=0;p<4;p++) for(let c=0;c<8;c++)
    [[0,499],[500,800],[801,1200],[0,Infinity]].forEach(([min,max],b)=>{
      const match=recommend([h,p,c,b]);
      assert.ok(match.price>=min&&match.price<=max);
    });
});
