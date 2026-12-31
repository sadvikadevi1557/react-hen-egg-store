import { useEffect, useState } from "react";
import { DEFAULT_SERVINGS } from "../../data/week";
import { useRecipePlans } from "../../hooks/useRecipePlans";
import type { Recipe, RecipeRequest } from "../../types";
import SectionHeading from "../common/SectionHeading";
import BreakfastWeek from "./BreakfastWeek";
import Plate from "./Plate";
import RecipeDetails from "./RecipeDetails";

interface Filters {
  maxMinutes: number;
  level: string;
  onlyFavorites: boolean;
}

const ANY_TIME = 30; // No recipe takes longer than this.
const timeLimits = [10, 15, 20];
const noFilters: Filters = {
  maxMinutes: ANY_TIME,
  level: "All",
  onlyFavorites: false,
};

// A shared link can name a recipe, for example /?recipe=toast#recipes.
const getLinkedRecipe = () =>
  new URLSearchParams(location.search).get("recipe");

interface RecipeFiltersProps {
  filters: Filters;
  onChange: (changes: Partial<Filters>) => void;
}

function RecipeFilters({ filters, onChange }: RecipeFiltersProps) {
  return (
    <div className="number-pair">
      <label className="field">
        Total time
        <select
          value={filters.maxMinutes}
          onChange={(e) => onChange({ maxMinutes: Number(e.target.value) })}
        >
          <option value={ANY_TIME}>Any time</option>
          {timeLimits.map((minutes) => (
            <option key={minutes} value={minutes}>
              Up to {minutes} min
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Difficulty
        <select
          value={filters.level}
          onChange={(e) => onChange({ level: e.target.value })}
        >
          <option>All</option>
          <option>Easy</option>
          <option>Medium</option>
        </select>
      </label>
    </div>
  );
}

interface RecipeFinderProps {
  recipes: Recipe[];
  request?: RecipeRequest | null;
}

export default function RecipeFinder({ recipes, request }: RecipeFinderProps) {
  const plans = useRecipePlans();
  const [filters, setFilters] = useState(noFilters);
  const [selectedId, setSelectedId] = useState(
    () => getLinkedRecipe() || recipes[0].id,
  );
  // `count` is part of the key of the recipe card. A new count starts the card
  // again with these servings, even when the recipe stays the same.
  const [opening, setOpening] = useState({
    servings: DEFAULT_SERVINGS,
    count: 0,
  });

  // Opens a recipe from another part of the page, whatever the filters are.
  function openRecipe(id: string, servings = DEFAULT_SERVINGS) {
    setFilters(noFilters);
    setSelectedId(id);
    setOpening(({ count }) => ({ servings, count: count + 1 }));
  }
  function openRecipeAndScroll(id: string, servings: number) {
    openRecipe(id, servings);
    requestAnimationFrame(() =>
      document
        .querySelector(".recipe-card")
        ?.scrollIntoView?.({ block: "start" }),
    );
  }
  useEffect(() => {
    if (request) openRecipe(request.id);
  }, [request]);

  const changeFilters = (changes: Partial<Filters>) =>
    setFilters({ ...filters, ...changes });
  const matches = recipes.filter(
    (recipe) =>
      (!filters.onlyFavorites || plans.favorites.includes(recipe.id)) &&
      recipe.minutes <= filters.maxMinutes &&
      (filters.level === "All" || recipe.level === filters.level),
  );
  const recipe = matches.find(({ id }) => id === selectedId) ?? matches[0];

  return (
    <section
      id="recipes"
      className="wrap recipes"
      aria-labelledby="recipes-title"
    >
      <SectionHeading>Recipe finder</SectionHeading>
      <h2 id="recipes-title">What's cooking?</h2>
      <button
        className="text-link"
        aria-pressed={filters.onlyFavorites}
        onClick={() => changeFilters({ onlyFavorites: !filters.onlyFavorites })}
      >
        {filters.onlyFavorites
          ? "All recipes"
          : "♥ Favorites (" + plans.favorites.length + ")"}
      </button>
      <BreakfastWeek
        recipes={recipes}
        plans={plans}
        onChoose={openRecipeAndScroll}
      />
      <div className="recipe-grid">
        <div>
          <RecipeFilters filters={filters} onChange={changeFilters} />
          <div className="dishes">
            {matches.map((match) => (
              <button
                key={match.id}
                aria-pressed={match === recipe}
                onClick={() => {
                  setSelectedId(match.id);
                  setOpening({ servings: DEFAULT_SERVINGS, count: 0 });
                }}
              >
                <Plate id={match.id} />
                <span>
                  <strong>{match.name}</strong>
                  <small>
                    {match.minutes} min · {match.level}
                  </small>
                </span>
              </button>
            ))}
          </div>
        </div>
        {recipe ? (
          <RecipeDetails
            key={recipe.id + opening.count}
            recipe={recipe}
            initialServings={opening.servings}
            plans={plans}
          />
        ) : (
          <div className="empty">
            <h3 role="status">No recipes match both filters.</h3>
            <button className="text-link" onClick={() => setFilters(noFilters)}>
              Show all recipes
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
