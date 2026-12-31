import assert from "node:assert/strict";
import test from "node:test";
import recipeData from "../public/recipes.json" with { type: "json" };
import { blankDesign } from "../src/data/cartonDesign.ts";
import { assortment, products } from "../src/data/products.ts";
import type { CartLine, Recipe } from "../src/types.ts";
import { boxSummary } from "../src/utils/box.ts";
import { cartReducer, totals } from "../src/utils/cart.ts";
import {
  createDesignItem,
  fillFromPreset,
  placeEgg,
} from "../src/utils/cartonDesign.ts";
import {
  catalog,
  describeContents,
  getShellPattern,
} from "../src/utils/catalog.ts";
import { PICKUP_TIMES, validateCheckout } from "../src/utils/checkout.ts";
import { money } from "../src/utils/format.ts";
import {
  estimateConsumption,
  priceQuote,
  scaleIngredients,
  splitIntoCartons,
} from "../src/utils/planning.ts";
import { recommendCarton } from "../src/utils/recommend.ts";
import { searchProducts } from "../src/utils/search.ts";
import { playStory, type StoryControls } from "../src/utils/storyControls.ts";
import { getSceneLayout } from "../src/utils/storyLayout.ts";

const recipes = recipeData as Recipe[];

test("egg descends past the rim of a stationary bowl and settles whole", () => {
  const before = getSceneLayout(0.39),
    landed = getSceneLayout(0.5);
  assert.equal(before.bowl, 0);
  assert.ok(before.y < 220);
  assert.deepEqual(
    [landed.x, landed.y, landed.crack, landed.bowl],
    [340, 269, 0, 0],
  );
});
test("egg cracks over the pan, cooks and is served in that order", () => {
  for (let i = 500; i <= 1000; i++) {
    const { bowl, pan, isCracked, crack, drop, spread, cook, fold, serve } =
      getSceneLayout(i / 1000);
    if (isCracked) assert.ok(bowl === -620 && pan < 10, "pan is in view");
    if (crack > 0) assert.ok(isCracked);
    if (drop > 0) assert.ok(crack > 0);
    if (cook > 0) assert.ok(drop === 181 && spread > 0);
    if (fold > 0) assert.equal(cook, 1);
    if (serve > 0) assert.ok(fold > 0.9);
  }
  const end = getSceneLayout(1);
  assert.deepEqual([end.x, end.y + end.drop], [340, 301]);
  assert.deepEqual([end.shell, end.serve], [0, 1]);
  assert.ok(Math.abs(end.pan) < 0.001);
});
test("camera and egg motion are continuous across stage boundaries", () => {
  let previous = getSceneLayout(0);
  for (let i = 1; i <= 1000; i++) {
    const frame = getSceneLayout(i / 1000);
    for (const key of ["farm", "bowl", "pan", "x", "y", "spin"] as const) {
      // The second half plays 2.5 times slower, so it may move further.
      const limit = i <= 500 ? 5 : 12;
      assert.ok(Math.abs(frame[key] - previous[key]) < limit, key);
    }
    previous = frame;
  }
});

// Plays the story with a fake window, section and clock. The fakes only have
// the parts that playStory uses, so they need a cast to the real types.
function simulate(initial = 0) {
  let now = 0,
    pending: FrameRequestCallback | null = null,
    progress = initial / 2,
    isEggLaid = false;
  const listeners: Partial<Record<string, (event: object) => void>> = {};
  const win = {
    scrollY: 0,
    performance: { now: () => now },
    document: { querySelector: () => null },
    requestAnimationFrame(fn: FrameRequestCallback) {
      pending = fn;
      return 1;
    },
    cancelAnimationFrame() {
      pending = null;
    },
    scrollTo(_: number, y: number) {
      this.scrollY = y;
    },
    addEventListener(k: string, f: (event: object) => void) {
      listeners[k] = f;
    },
    removeEventListener(k: string) {
      delete listeners[k];
    },
  };
  const el = {
    offsetHeight: 1800,
    firstElementChild: { offsetHeight: 1000 },
    contains: () => true,
  };
  const controls: { current: StoryControls | null } = { current: null };
  const stop = playStory(
    el as unknown as HTMLElement,
    initial,
    (p, laid) => ([progress, isEggLaid] = [p, laid]),
    win as unknown as Window,
    controls,
  );
  return {
    win,
    goTo: (step: number) => controls.current?.goTo(step),
    stop,
    state: () => [progress, win.scrollY],
    isEggLaid: () => isEggLaid,
    tick(ms: number) {
      now += ms;
      pending?.(now);
    },
    fire(type: string, data = {}) {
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
  assert.deepEqual(s.state(), [0.5, 400]);
  s.tick(300);
  s.fire("wheel");
  s.tick(5600);
  assert.deepEqual(s.state(), [1, 800]);
  assert.equal(s.fire("wheel"), false);
  s.stop();
});

test("the pan button plays the crack and the fold from every scene", () => {
  for (const step of [0, 1, 2]) {
    const s = simulate(step);
    s.win.scrollY = step * 400;
    s.fire("scroll");
    s.goTo(2);
    assert.deepEqual(s.state(), [0.5, 400]);
    s.tick(2800);
    assert.equal(s.state()[0], 0.75);
    s.goTo(2); // A second click doesn't start it again.
    s.tick(2800);
    assert.deepEqual(s.state(), [1, 800]);
  }
});

test("scrolling up goes back one scene per gesture and keeps the laid egg", () => {
  const s = simulate(2);
  s.win.scrollY = 800;
  s.fire("scroll");
  assert.ok(s.fire("wheel", { deltaY: -1 }));
  for (let i = 0; i < 16; i++) {
    s.tick(100);
    s.fire("wheel", { deltaY: -1 });
  }
  assert.deepEqual(s.state(), [0.5, 400]);
  s.tick(300);
  s.fire("wheel", { deltaY: -1 });
  s.tick(1500);
  assert.deepEqual(s.state(), [0, 0]);
  assert.equal(s.isEggLaid(), true);
  s.tick(300);
  assert.equal(s.fire("wheel", { deltaY: -1 }), false);
  // The egg is already there, so the next gesture starts at once.
  s.fire("wheel");
  s.tick(2250);
  assert.deepEqual(s.state(), [0.5, 400]);
});

test("the opposite gesture turns the egg around halfway", () => {
  const s = simulate();
  s.tick(2500);
  s.fire("wheel");
  s.tick(1125);
  assert.equal(s.state()[0], 0.25);
  s.fire("keydown", { key: "ArrowUp" });
  s.tick(750);
  assert.deepEqual(s.state(), [0, 0]);
});

test("a gesture taken back during the opening leaves the egg in the nest", () => {
  const s = simulate();
  s.fire("wheel");
  s.fire("wheel", { deltaY: -1 });
  s.tick(5000);
  assert.deepEqual(s.state(), [0, 0]);
  s.fire("wheel");
  s.tick(2250);
  assert.deepEqual(s.state(), [0.5, 400]);
});

test("one swipe moves one scene in either direction", () => {
  const s = simulate();
  const swipe = (from: number, ...to: number[]) => {
    s.fire("touchstart", { touches: [{ clientY: from }] });
    return to.map((clientY) => s.fire("touchmove", { touches: [{ clientY }] }));
  };
  swipe(400, 390);
  s.tick(4900);
  s.fire("touchmove", { touches: [{ clientY: 320 }] });
  s.tick(2000);
  assert.deepEqual(s.state(), [0.5, 400]);
  assert.deepEqual(swipe(300, 310, 380), [true, true]);
  s.tick(1500);
  assert.deepEqual(s.state(), [0, 0]);
  // Pulling down at the nest stays with the browser.
  assert.deepEqual(swipe(300, 320), [false]);
});

test("mouse drag advances once and storefront scrolling stays manual", () => {
  const s = simulate();
  s.fire("pointerdown", { pointerType: "mouse", button: 0, clientY: 70 });
  s.fire("pointermove", { buttons: 1, clientY: 78 });
  s.tick(4900);
  assert.deepEqual(s.state(), [0.5, 400]);
  s.win.scrollY = 1100;
  s.fire("scroll");
  assert.equal(s.fire("wheel"), false);
  assert.equal(s.fire("wheel", { deltaY: -1 }), false);
  s.tick(2000);
  assert.deepEqual(s.state(), [0.5, 1100]);
});

test("reaching the very top starts again with the hen", () => {
  for (const step of [1, 2]) {
    const s = simulate(step);
    s.win.scrollY = 600;
    s.fire("scroll");
    s.win.scrollY = 1;
    s.fire("scroll");
    s.win.scrollY = 0;
    s.fire("scroll");
    assert.deepEqual(s.state(), [0, 0]);
    assert.equal(s.isEggLaid(), false);
    // The hen lays a new egg first.
    s.fire("wheel");
    s.tick(2400);
    assert.equal(s.state()[0], 0);
  }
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
  assert.ok(a && b);
  const lines = [a, b, a, products[0]].reduce<CartLine[]>(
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
  assert.ok(result);
  assert.equal(result.weekly, 15);
  assert.equal(result.eggs, 18);
  assert.equal(result.regular, 4225);
  assert.equal(estimateConsumption(0, 1, 0), null);
  assert.equal(estimateConsumption(2, 2.5, 0), null);
  assert.equal(estimateConsumption(12, 14, 1)?.eggs, 168);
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
  assert.ok(toast);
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
  assert.ok(a && b);
  assert.notEqual(a.id, b.id);
  assert.equal(a.price, b.price);
  assert.equal(a.price, 400);
  assert.notEqual(
    a.id,
    createDesignItem({ ...blankDesign, slots, label: "Jo" })?.id,
  );
  assert.equal(
    createDesignItem({ ...blankDesign, slots: Array(6).fill(null) }),
    null,
  );
  assert.equal(createDesignItem({ ...blankDesign, slots, wrap: 7 }), null);
  assert.equal(
    createDesignItem({ ...blankDesign, slots: fillFromPreset(12, "Budget") })
      ?.price,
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
