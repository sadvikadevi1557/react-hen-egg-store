import { useEffect, useState } from "react";

function isRecipe(recipe) {
  return (
    recipe?.id &&
    recipe.name &&
    Number.isFinite(recipe.eggs) &&
    Array.isArray(recipe.steps) &&
    Array.isArray(recipe.ingredients) &&
    recipe.ingredients.every(Array.isArray)
  );
}

async function fetchRecipes(signal) {
  const response = await fetch("/recipes.json", { signal });
  if (!response.ok) throw new Error("Recipe request failed");
  const recipes = await response.json();
  if (!Array.isArray(recipes) || !recipes.length || !recipes.every(isRecipe))
    throw new Error("Invalid recipes");
  return recipes;
}

// `status` is "loading", "ready" or "failed".
export function useRecipes() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: "loading", recipes: [] });

  useEffect(() => {
    // Stops the request when the component is removed or a retry starts.
    const controller = new AbortController();
    const { signal } = controller;
    fetchRecipes(signal)
      .then((recipes) => {
        if (!signal.aborted) setState({ status: "ready", recipes });
      })
      .catch(() => {
        if (!signal.aborted) setState({ status: "failed", recipes: [] });
      });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setState({ status: "loading", recipes: [] });
    setAttempt((n) => n + 1);
  }
  return { ...state, retry };
}
