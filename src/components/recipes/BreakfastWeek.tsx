import { useState } from "react";
import { useCart } from "../../context/CartContext";
import { MAX_SERVINGS, weekdays } from "../../data/week";
import type { RecipePlans } from "../../hooks/useRecipePlans";
import type { Recipe } from "../../types";
import { money } from "../../utils/format";
import { priceQuote, splitIntoCartons } from "../../utils/planning";
import VarietySelect from "../common/VarietySelect";

// Joins the saved week with the recipes and skips anything that is not valid.
function getBreakfasts(week: RecipePlans["week"], recipes: Recipe[]) {
  return weekdays.flatMap((name, day) => {
    const servings = week[day]?.servings ?? 0;
    const recipe = recipes.find(({ id }) => id === week[day]?.id);
    const areServingsValid =
      Number.isInteger(servings) && servings >= 1 && servings <= MAX_SERVINGS;
    return recipe && areServingsValid ? [{ name, day, recipe, servings }] : [];
  });
}

interface BreakfastWeekProps {
  recipes: Recipe[];
  plans: RecipePlans;
  onChoose: (recipeId: string, servings: number) => void;
}

export default function BreakfastWeek({
  recipes,
  plans,
  onChoose,
}: BreakfastWeekProps) {
  const { eggs: eggsInCart, addCartons, openCart } = useCart();
  const [kind, setKind] = useState(0);

  const breakfasts = getBreakfasts(plans.week, recipes);
  const eggsPlanned = breakfasts.reduce(
    (sum, { recipe, servings }) => sum + recipe.eggs * servings,
    0,
  );
  const cartons = splitIntoCartons(Math.max(0, eggsPlanned - eggsInCart));
  const quote = priceQuote({ kind, frequency: 0, cartons });
  const extraEggs = eggsInCart + quote.eggs - eggsPlanned;
  const ideas = recipes.filter((recipe) => recipe.eggs <= extraEggs);

  if (!eggsPlanned && !eggsInCart) return null;
  return (
    <div className="week">
      <h3>{eggsPlanned ? "Your breakfast week" : "Cook from your cart"}</h3>
      {breakfasts.map(({ name, day, recipe, servings }) => (
        <div key={name} className="packing-head">
          <button onClick={() => onChoose(recipe.id, servings)}>
            {name} · {recipe.name} × {servings}
          </button>
          <button
            className="text-link"
            onClick={() => plans.setBreakfast(day, null)}
          >
            Remove
          </button>
        </div>
      ))}
      <p>
        {eggsPlanned ? eggsPlanned + " eggs planned · " : ""}
        {eggsInCart} in cart
        {quote.eggs ? " · " + quote.label + " needed" : ""}
      </p>
      {quote.eggs > 0 && (
        <>
          <VarietySelect
            label="Weekly carton"
            value={kind}
            onChange={setKind}
          />
          <button
            className="primary"
            onClick={() => {
              addCartons(cartons, kind);
              openCart();
            }}
          >
            Add {quote.eggs} for the week · {money(quote.subtotal)}
          </button>
        </>
      )}
      {ideas.length > 0 && (
        <div className="studio-pills">
          <strong>
            {extraEggs} {eggsPlanned ? "extra" : "available"} · Try one serving
          </strong>
          {ideas.map((recipe) => (
            <button key={recipe.id} onClick={() => onChoose(recipe.id, 1)}>
              {recipe.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
