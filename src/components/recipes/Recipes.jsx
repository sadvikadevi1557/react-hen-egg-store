import React from "react";
import { useRecipes } from "../../hooks/useRecipes";
import RecipeFinder from "./RecipeFinder";

export default function Recipes({ request }) {
  const { status, recipes, retry } = useRecipes();
  if (status === "ready")
    return <RecipeFinder recipes={recipes} request={request} />;
  return (
    <section id="recipes" className="wrap recipes">
      {status === "loading" ? (
        <p role="status">Loading recipes…</p>
      ) : (
        <div role="alert">
          Recipes couldn’t load.{" "}
          <button className="text-link" onClick={retry}>
            Try again
          </button>
        </div>
      )}
    </section>
  );
}
