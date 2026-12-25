import assert from "node:assert/strict";
import test from "node:test";
import recipes from "../public/recipes.json" with { type: "json" };
import { blankDesign } from "../src/data/cartonDesign.js";
import { assortment, products } from "../src/data/products.js";
import { boxSummary } from "../src/utils/box.js";
import { cartReducer, totals } from "../src/utils/cart.js";
import {
  createDesignItem,
  fillFromPreset,
  placeEgg,
} from "../src/utils/cartonDesign.js";
import {
  catalog,
  describeContents,
  getShellPattern,
} from "../src/utils/catalog.js";
import { PICKUP_TIMES, validateCheckout } from "../src/utils/checkout.js";
import { money } from "../src/utils/format.js";
import {
  estimateConsumption,
  priceQuote,
  scaleIngredients,
  splitIntoCartons,
} from "../src/utils/planning.js";
import { recommendCarton } from "../src/utils/recommend.js";
import { searchProducts } from "../src/utils/search.js";
import { playStory } from "../src/utils/storyControls.js";
import { getSceneLayout } from "../src/utils/storyLayout.js";

test("egg descends past the rim of a stationary bowl and settles whole", () => {
  const before = getSceneLayout(0.39),
    landed = getSceneLayout(0.51);
  assert.equal(before.bowl, 0);
  assert.ok(before.y < 220);
  assert.deepEqual(
    [landed.x, landed.y, landed.crack, landed.bowl],
    [340, 269, 0, 0],
  );
  assert.equal(getSceneLayout(0.55).crack, 0);
});
test("egg cracks before the omelette appears and finishes centered in pan", () => {
  assert.equal(getSceneLayout(0.75).crack, 1);
  assert.equal(getSceneLayout(0.75).reveal, 0);
  const end = getSceneLayout(1);
  assert.deepEqual([end.pan, end.x, end.y, end.reveal], [0, 340, 308, 1]);
});
test("camera and egg motion are continuous across stage boundaries", () => {
  let previous = getSceneLayout(0);
  for (let i = 1; i <= 1000; i++) {
    const frame = getSceneLayout(i / 1000);
    for (const key of ["farm", "bowl", "pan", "x", "y", "spin"]) {
      assert.ok(Math.abs(frame[key] - previous[key]) < 5, key);
    }
    previous = frame;
  }
});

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
    Object.keys(
      validateCheckout({ name: "  ", email: "a@b", slot: "invalid" }),
    ),
    ["name", "email", "slot"],
  );
  assert.deepEqual(
    validateCheckout({
      name: "Robin",
      email: "r@example.com",
      slot: PICKUP_TIMES[1],
    }),
    {},
  );
});

test("weekly consumption minimizes extra eggs and uses the fewest boxes", () => {
  assert.deepEqual(splitIntoCartons(37), { 6: 1, 12: 1, 24: 1 });
  const result = estimateConsumption(3, 5, 0);
  assert.equal(result.weekly, 15);
  assert.equal(result.eggs, 18);
  assert.equal(result.regular, 4225);
  assert.equal(estimateConsumption(0, 1, 0), null);
  assert.equal(estimateConsumption(2, 2.5, 0), null);
  assert.equal(estimateConsumption(12, 14, 1).eggs, 168);
  for (let n = 1; n <= 168; n++) {
    const { eggs } = priceQuote({
      kind: 2,
      cartons: splitIntoCartons(n),
      frequency: 0,
    });
    assert.ok(eggs >= n && eggs - n < 6);
  }
});
test("schedule discounts round to cents per delivery before annual averaging", () => {
  const plan = { kind: 0, cartons: splitIntoCartons(12) };
  const costs = [0, 1, 2].map((frequency) =>
    priceQuote({ ...plan, frequency }),
  );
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
  assert.deepEqual(scaleIngredients(toast, 3), [
    "3 hen eggs",
    "3 slices of bread",
    "3 tbsp Greek yogurt",
    "3 tsp chopped dill",
  ]);
  assert.equal(scaleIngredients(toast, 1)[0], "1 hen egg");
});

test("Pearl & Meadow filters as mixed and totals all three sizes", () => {
  const cartons = searchProducts({
    color: "mixed",
    query: "pearl meadow",
    size: "all",
  }).filter((item) => item.baseId === "pearl-meadow");
  assert.equal(cartons.length, 3);
  for (const item of cartons) {
    const half = item.size / 2;
    assert.equal(describeContents(item), half + " white · " + half + " blue");
    const eggs = item.size;
    assert.deepEqual(totals([{ item, qty: 1 }]), {
      count: 1,
      eggs,
      cents: (eggs * 700) / 12,
    });
  }
});

test("every package has six repeating shells, a unique URL and a matching plan", () => {
  assert.equal(new Set(catalog.map((p) => p.id)).size, 69);
  for (const item of catalog) {
    const kind = assortment.findIndex((p) => p.id === item.baseId);
    const size = item.size;
    assert.equal(getShellPattern(item).length, 6);
    assert.equal(
      describeContents(item)
        .split(" · ")
        .reduce((sum, s) => sum + parseInt(s), 0),
      size,
    );
    assert.equal(
      priceQuote({ kind, cartons: splitIntoCartons(size), frequency: 0 })
        .subtotal,
      item.price,
    );
  }
});

test("custom designs preserve layout, personalization and prices", () => {
  const slots = fillFromPreset(6, "Rainbow");
  const a = createDesignItem({ ...blankDesign, slots, label: "Ada" });
  const b = createDesignItem({
    ...blankDesign,
    slots: placeEgg(slots, 1, slots[0], 0),
    label: "Ada",
  });
  assert.notEqual(a.id, b.id);
  assert.equal(a.price, b.price);
  assert.equal(a.price, 400);
  assert.notEqual(
    a.id,
    createDesignItem({ ...blankDesign, slots, label: "Jo" }).id,
  );
  assert.equal(
    createDesignItem({ ...blankDesign, slots: Array(6).fill(null) }),
    null,
  );
  assert.equal(createDesignItem({ ...blankDesign, slots, wrap: 7 }), null);
  assert.equal(
    createDesignItem({ ...blankDesign, slots: fillFromPreset(12, "Budget") })
      .price,
    575,
  );
});
test("empty slots accept new eggs and occupied ones only allow swaps", () => {
  assert.deepEqual(placeEgg([null, 1], 0, 2), [2, 1]);
  assert.deepEqual(placeEgg([0, 1], 1, 2), [0, 1]);
  assert.deepEqual(placeEgg([0, 1], 1, 0, 0), [1, 0]);
});
test("quiz stays within each price range for every answer combination", () => {
  for (let h = 0; h < 4; h++)
    for (let p = 0; p < 4; p++)
      for (let c = 0; c < 8; c++)
        [
          [0, 499],
          [500, 800],
          [801, 1200],
          [0, Infinity],
        ].forEach(([min, max], b) => {
          const match = recommendCarton([h, p, c, b]);
          assert.ok(match.price >= min && match.price <= max);
        });
});
