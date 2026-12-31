// @vitest-environment jsdom
import { afterEach, beforeAll, expect, test } from "vitest";
import { render, screen, within, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { CartProvider } from "../src/context/CartProvider";
import Shop from "../src/components/shop/Shop";
import BoxBuilder from "../src/components/builder/BoxBuilder";

beforeAll(() => {
  // jsdom lacks the native modal top layer.
  HTMLDialogElement.prototype.showModal ??= function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function () {
    this.open = false;
  };
});
import { vi } from "vitest";
import recipes from "../public/recipes.json";
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});
function setup(view: ReactNode, path = "/") {
  const user = userEvent.setup();
  render(
    <MemoryRouter initialEntries={[path]}>
      <CartProvider>{view}</CartProvider>
    </MemoryRouter>,
  );
  return user;
}
test("search and budget combine, reset restores the catalog, price sort changes order", async () => {
  const user = setup(<Shop />);
  await user.type(screen.getByLabelText("Search eggs"), "blue");
  await user.selectOptions(screen.getByLabelText("Price per carton"), "600");
  expect(screen.getByText("No matching cartons")).toBeTruthy();
  await user.click(screen.getByText("Reset filters"));
  await user.selectOptions(screen.getByLabelText("Sort by"), "low");
  expect(screen.getAllByRole("article")[0].textContent).toContain(
    "Pearl Whites",
  );
}, 15000);

test("product route shares quantities with the filtered shop", async () => {
  const user = setup(<Shop />);
  await user.click(screen.getByText("white"));
  await user.click(screen.getByLabelText("View Pearl Whites details"));
  const detail = within(
    await screen.findByRole("dialog", {}, { timeout: 5000 }),
  );
  await user.click(detail.getByLabelText("Add Pearl Whites to demo cart"));
  await user.click(detail.getByLabelText("Increase Pearl Whites cartons"));
  await user.click(detail.getByText("Back to shop"));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByText("2")).toBeTruthy();
}, 15000);

test("direct product URLs render a detail or an unavailable message", async () => {
  setup(<Shop />, "/eggs/blue");
  expect((await screen.findByRole("dialog")).textContent).toContain(
    "Pale blue-green",
  );
  cleanup();
  setup(<Shop />, "/eggs/missing");
  expect((await screen.findByRole("dialog")).textContent).toContain(
    "unavailable",
  );
});

test("build a six pack, validate checkout, edit and finish the demo", async () => {
  const user = setup(<BoxBuilder />);
  await user.click(screen.getByText("6 eggs"));
  const add = screen.getByText<HTMLButtonElement>(/Add custom box/);
  expect(add.disabled).toBe(true);
  for (const color of ["brown", "white", "blue"]) {
    const plus = screen.getByLabelText("Increase " + color + " eggs");
    await user.click(plus);
    await user.click(plus);
  }
  expect(
    screen.getByLabelText<HTMLButtonElement>("Increase blue eggs").disabled,
  ).toBe(true);
  await user.click(add);
  const cart = within(screen.getByRole("dialog"));
  expect(cart.getByText("$3.42", { selector: "b" })).toBeTruthy();
  await user.click(cart.getByText(/Demo checkout/));
  await user.click(cart.getByText(/Review demo order/));
  expect(cart.getAllByRole("alert")).toHaveLength(3);
  expect(document.activeElement).toBe(cart.getByLabelText("Pickup name"));
  await user.click(cart.getByText("Use sample details"));
  await user.click(cart.getByText(/Review demo order/));
  await user.click(cart.getByText("Edit pickup details"));
  expect(cart.getByLabelText<HTMLInputElement>("Email").value).toBe(
    "robin@example.com",
  );
  await user.click(cart.getByText(/Review demo order/));
  await user.click(cart.getByText("Finish demo"));
  expect(cart.getByText(/now empty/)).toBeTruthy();
}, 15000);

import Planner from "../src/components/planner/Planner";
import Recipes from "../src/components/recipes/Recipes";

test("calculator transfers a mix to a manageable demo plan", async () => {
  HTMLElement.prototype.scrollIntoView ??= function () {};
  const user = setup(<Planner />);
  const input = screen.getByLabelText("Eggs each per week");
  await user.clear(input);
  expect(
    screen.getByText<HTMLButtonElement>(/Use this weekly mix/).disabled,
  ).toBe(true);
  await user.type(input, "5");
  expect(screen.getByText("3 extra each week")).toBeTruthy();
  await user.click(screen.getByText(/Use this weekly mix/));
  expect(screen.getByText("18 eggs per delivery")).toBeTruthy();
  await user.selectOptions(screen.getByLabelText("Delivery schedule"), "2");
  await user.click(screen.getByText("Save demo plan"));
  expect(screen.getByText(/Monthly/, { selector: "p" }).textContent).toContain(
    "Chestnut Browns",
  );
  await user.click(screen.getByText("Pause"));
  expect(screen.getByText(/My demo plan · Paused/)).toBeTruthy();
  await user.click(screen.getByText("Resume"));
  await user.click(screen.getByText("Edit plan"));
  await user.click(screen.getByLabelText("Increase 6-egg cartons"));
  await user.click(screen.getByText("Update demo plan"));
  expect(
    screen.getByText(/2 × 6 eggs/, { selector: ".saved-plan p" }),
  ).toBeTruthy();
  await user.click(screen.getByText("Cancel plan"));
  expect(screen.queryByText("Edit plan")).toBeNull();
}, 20000);

test("recipe filters, scaling and shopping for full cartons", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockRejectedValueOnce(Error("offline"))
      .mockResolvedValue({ ok: true, json: async () => recipes }),
  );
  const user = setup(<Recipes />);
  expect(screen.getByText(/Loading recipes/)).toBeTruthy();
  await user.click(await screen.findByText("Try again"));
  await screen.findByLabelText("Total time");
  await user.selectOptions(screen.getByLabelText("Total time"), "10");
  await user.selectOptions(screen.getByLabelText("Difficulty"), "Medium");
  await user.click(screen.getByText("Show all recipes"));
  await user.click(
    screen.getByText("Spinach frittata", { selector: "strong" }),
  );
  for (let i = 0; i < 3; i++)
    await user.click(screen.getByLabelText("Increase servings"));
  expect(screen.getByText("15 hen eggs")).toBeTruthy();
  expect(screen.getByText("5 cups spinach")).toBeTruthy();
  await user.selectOptions(screen.getByLabelText("Eggs for this recipe"), "1");
  await user.click(screen.getByText(/Add 18 eggs to cart/));
  const cart = within(screen.getByRole("dialog"));
  expect(cart.getByRole("heading", { name: "Pearl Whites" })).toBeTruthy();
  expect(cart.getByText("Pearl Whites · 6")).toBeTruthy();
  expect(cart.getByText("$8.63")).toBeTruthy();
}, 20000);

test("carton sizes have distinct prices and survive remount", async () => {
  const user = setup(<Shop />);
  await user.selectOptions(screen.getByLabelText("Carton size"), "all");
  expect(screen.getByText("23 of 23 varieties")).toBeTruthy();
  await user.click(screen.getByLabelText("Pearl Whites 6 eggs"));
  await user.click(screen.getByLabelText("Add Pearl Whites · 6 to demo cart"));
  await user.click(screen.getByLabelText("Pearl Whites 12 eggs"));
  await user.click(screen.getByLabelText("Add Pearl Whites to demo cart"));
  expect(screen.getByText("Pearl Whites added")).toBeTruthy();
  cleanup();
  setup(<Shop />);
  expect(screen.getByText("2 cartons, 18 eggs. Total $8.63")).toBeTruthy();
}, 15000);

test("quick fill keeps the first egg and prices the remaining slots", async () => {
  const user = setup(<BoxBuilder />);
  await user.click(screen.getByText("6 eggs"));
  await user.click(screen.getByLabelText("Increase brown eggs"));
  await user.click(screen.getByLabelText("Fill remaining with Pearl Whites"));
  expect(screen.getByText("6 of 6 filled")).toBeTruthy();
  await user.click(screen.getByText(/Add custom box/));
  expect(
    within(screen.getByRole("dialog")).getByText("1 brown · 5 white"),
  ).toBeTruthy();
  expect(
    screen.getAllByText("1 carton, 6 eggs. Total $2.94").length,
  ).toBeGreaterThan(0);
});

import Story from "../src/components/story/Story";

test("reduced motion story supports custom mixes and recipe selection", async () => {
  vi.stubGlobal("matchMedia", () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  }));
  vi.stubGlobal("scrollTo", vi.fn());
  const onMix = vi.fn();
  const onRecipe = vi.fn();
  const user = setup(<Story onMix={onMix} onRecipe={onRecipe} />);
  await user.click(screen.getByLabelText("Say hello to Henrietta"));
  expect(screen.getByText("Good morning, sunshine!")).toBeTruthy();
  await user.click(screen.getByText(/Follow the journey/));
  await user.click(screen.getByText("brown"));
  await user.click(screen.getByText("Build this box"));
  expect(onMix).toHaveBeenCalledWith([0, 6, 6]);
  await user.click(screen.getByText(/To the pan/));
  await user.click(screen.getByText("Sunny-side up"));
  await user.click(screen.getByText("View recipe"));
  expect(onRecipe).toHaveBeenCalledWith({ id: "sunny" });
  await user.click(screen.getByText(/Replay/));
  expect(screen.getByText("Good mornings")).toBeTruthy();
}, 15000);

test("favorites persist and comparisons include the chosen size", async () => {
  const user = setup(<Shop />);
  await user.click(screen.getByLabelText("Favorite Pearl Whites"));
  await user.click(screen.getByLabelText("Pearl Whites 24 eggs"));
  await user.click(screen.getByLabelText("Compare Pearl Whites"));
  await user.click(screen.getByLabelText("Compare Chestnut Browns"));
  await user.click(screen.getByText(/Compare .2\/3/));
  const comparison = within(screen.getByRole("dialog"));
  expect(comparison.getByText("24 eggs · $11.50")).toBeTruthy();
  expect(comparison.getByText("12 eggs · $6.50")).toBeTruthy();
  cleanup();
  setup(<Shop />);
  await user.click(screen.getByText(/Wishlist/));
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(
    screen.getByLabelText("Favorite Pearl Whites").getAttribute("aria-pressed"),
  ).toBe("true");
}, 20000);

test("saved designs retain seven-shell positions and gift details across reload", async () => {
  const user = setup(<BoxBuilder />);
  await user.click(screen.getByText("Rainbow"));
  await user.type(screen.getByLabelText("Carton name"), "Ada");
  await user.click(screen.getByLabelText("Blush Pink"));
  await user.click(screen.getByText("Save carton"));
  cleanup();
  setup(<BoxBuilder />);
  await user.click(screen.getByText("Edit"));
  expect(screen.getByLabelText<HTMLInputElement>("Carton name").value).toBe(
    "Ada",
  );
  await user.click(screen.getByText("Reopen box"));
  await user.click(screen.getByText("Move an egg"));
  await user.click(screen.getByLabelText("Spot 1, Pearl Whites"));
  await user.click(screen.getByLabelText("Spot 2, Blush Creams"));
  expect(screen.getByLabelText("Spot 1, Blush Creams")).toBeTruthy();
}, 20000);
test("cooking mode scales the checklist and steps through the recipe", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({ ok: true, json: async () => recipes }),
  );
  const user = setup(<Recipes />);
  await user.click(await screen.findByText(/Let’s cook/));
  const guide = within(screen.getByRole("dialog"));
  await user.click(guide.getByText(/Ingredients/));
  await user.click(guide.getByLabelText("Increase cooking servings"));
  await user.click(guide.getByLabelText("6 hen eggs"));
  expect(guide.getByText(/Ingredients · 1/)).toBeTruthy();
  await user.click(guide.getByText(/Next step/));
  expect(guide.getByText("Step 2 of 3")).toBeTruthy();
  await user.click(guide.getByText(/Previous/));
  expect(guide.getByText("Step 1 of 3")).toBeTruthy();
}, 15000);
