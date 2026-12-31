import { lazy, Suspense, useLayoutEffect, useState } from "react";
import BoxBuilder from "./components/builder/BoxBuilder";
import ErrorBoundary from "./components/common/ErrorBoundary";
import Flock from "./components/flock/Flock";
import Faq from "./components/layout/Faq";
import Footer from "./components/layout/Footer";
import Header from "./components/layout/Header";
import Seasons from "./components/shop/Seasons";
import Shop from "./components/shop/Shop";
import Story from "./components/story/Story";
import type { Product, RecipeRequest } from "./types";
import { scrollToHash } from "./utils/scrollToHash";

const Planner = lazy(() => import("./components/planner/Planner"));
const Recipes = lazy(() => import("./components/recipes/Recipes"));

interface KitchenProps {
  planRequest: Product | null;
  recipeRequest: RecipeRequest | null;
}

function Kitchen({ planRequest, recipeRequest }: KitchenProps) {
  useLayoutEffect(() => {
    scrollToHash(["planner", "subscription", "recipes", "faq"]);
  }, []);
  return (
    <>
      <Planner request={planRequest} />
      <Recipes request={recipeRequest} />
    </>
  );
}

export default function App() {
  // One section can ask another to show something. Each request is a new
  // object, so asking for the same thing twice still works.
  const [planRequest, setPlanRequest] = useState<Product | null>(null);
  const [recipeRequest, setRecipeRequest] = useState<RecipeRequest | null>(
    null,
  );
  const [mixRequest, setMixRequest] = useState<number[] | null>(null);

  useLayoutEffect(() => {
    if (window.scrollY === 0)
      scrollToHash([
        "shop",
        "builder",
        "flock",
        "seasons",
        "faq",
        "kitchen",
        "planner",
        "subscription",
        "recipes",
      ]);
  }, []);

  return (
    <div id="top">
      <a className="skip" href="#shop">
        Skip to products
      </a>
      <Header />
      <main>
        <Story onRecipe={setRecipeRequest} onMix={setMixRequest} />
        <ErrorBoundary>
          <Shop
            onRecipe={setRecipeRequest}
            onPlan={(item) => setPlanRequest({ ...item })}
          />
        </ErrorBoundary>
        <BoxBuilder mixRequest={mixRequest} />
        <Flock />
        <Seasons />
        <div
          className="kitchen-links"
          id="kitchen"
          role="navigation"
          aria-label="Planning and cooking"
        >
          <a href="#planner">Calculator</a>
          <a href="#subscription">Subscriptions</a>
          <a href="#recipes">Recipe finder</a>
        </div>
        <ErrorBoundary>
          <Suspense
            fallback={
              <p className="wrap" role="status">
                Loading kitchen…
              </p>
            }
          >
            <Kitchen planRequest={planRequest} recipeRequest={recipeRequest} />
          </Suspense>
        </ErrorBoundary>
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
