import { useState } from "react";
import { weekdays } from "../../data/week";
import type { RecipePlans } from "../../hooks/useRecipePlans";
import type { Recipe } from "../../types";
import CookingMode from "./CookingMode";

function getRecipeLink(id: string) {
  const link = new URL("/", location.origin);
  link.searchParams.set("recipe", id);
  link.hash = "recipes";
  return link.href;
}

interface RecipeActionsProps {
  recipe: Recipe;
  servings: number;
  onServingsChange: (servings: number) => void;
  plans: RecipePlans;
}

export default function RecipeActions({
  recipe,
  servings,
  onServingsChange,
  plans,
}: RecipeActionsProps) {
  const [isCooking, setIsCooking] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [day, setDay] = useState(0);
  const isFavorite = plans.favorites.includes(recipe.id);

  async function copyLink() {
    const link = getRecipeLink(recipe.id);
    try {
      await navigator.clipboard.writeText(link);
      setShareMessage("Recipe link copied.");
    } catch {
      // Show the link instead, so it can be copied by hand.
      setShareMessage(link);
    }
  }
  function addToWeek() {
    plans.setBreakfast(day, { id: recipe.id, servings });
    setDay((day + 1) % weekdays.length);
  }

  return (
    <div className="cook-actions">
      <button className="primary" onClick={() => setIsCooking(true)}>
        Let’s cook →
      </button>
      <button
        aria-pressed={isFavorite}
        onClick={() => plans.toggleFavorite(recipe.id)}
      >
        {isFavorite ? "♥ Saved" : "♡ Save recipe"}
      </button>
      <button onClick={copyLink}>Copy link</button>
      {shareMessage && <small role="status">{shareMessage}</small>}
      <div>
        <select
          aria-label="Breakfast day"
          value={day}
          onChange={(e) => setDay(Number(e.target.value))}
        >
          {weekdays.map((name, index) => (
            <option key={name} value={index}>
              {name}
            </option>
          ))}
        </select>
        <button onClick={addToWeek}>
          {plans.week[day] ? "Replace breakfast" : "Add to week"}
        </button>
      </div>
      {isCooking && (
        <CookingMode
          recipe={recipe}
          servings={servings}
          onServingsChange={onServingsChange}
          onClose={() => setIsCooking(false)}
        />
      )}
    </div>
  );
}
