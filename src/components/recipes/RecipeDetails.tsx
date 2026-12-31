import { useState } from "react";
import { useCart } from "../../context/CartContext";
import type { RecipePlans } from "../../hooks/useRecipePlans";
import type { Recipe } from "../../types";
import { money } from "../../utils/format";
import {
  priceQuote,
  scaleIngredients,
  splitIntoCartons,
} from "../../utils/planning";
import VarietySelect from "../common/VarietySelect";
import RecipeActions from "./RecipeActions";
import ServingsStepper from "./ServingsStepper";

// Works out the cartons a recipe needs and adds them to the cart.
function RecipeShopping({ eggsNeeded }: { eggsNeeded: number }) {
  const { eggs: eggsInCart, addCartons, openCart } = useCart();
  const [kind, setKind] = useState(0);
  const [useCartEggs, setUseCartEggs] = useState(true);
  const missing = Math.max(0, eggsNeeded - (useCartEggs ? eggsInCart : 0));
  const cartons = splitIntoCartons(missing);
  const quote = priceQuote({ kind, cartons, frequency: 0 });

  function getSummary() {
    const needed =
      "Recipe needs " + eggsNeeded + (eggsNeeded === 1 ? " egg. " : " eggs. ");
    if (!missing) return needed + "You have enough eggs.";
    const extra = quote.eggs - missing;
    return (
      needed +
      "Sold in full cartons · " +
      quote.label +
      (extra ? " (" + extra + " extra)." : ".")
    );
  }

  return (
    <div className="recipe-buy">
      <VarietySelect
        label="Eggs for this recipe"
        value={kind}
        onChange={setKind}
      />
      {eggsInCart > 0 && (
        <label>
          <input
            type="checkbox"
            checked={useCartEggs}
            onChange={(e) => setUseCartEggs(e.target.checked)}
          />{" "}
          Count the {eggsInCart} eggs in my cart
        </label>
      )}
      <p role="status">{getSummary()}</p>
      <button
        className="primary"
        onClick={() => {
          addCartons(cartons, kind);
          openCart();
        }}
      >
        {missing
          ? "Add " + quote.eggs + " eggs to cart · " + money(quote.subtotal)
          : "View demo cart"}
      </button>
      <small>
        Only hen eggs are added. Other ingredients are for the recipe.
      </small>
    </div>
  );
}

interface RecipeDetailsProps {
  recipe: Recipe;
  initialServings: number;
  plans: RecipePlans;
}

export default function RecipeDetails({
  recipe,
  initialServings,
  plans,
}: RecipeDetailsProps) {
  const [servings, setServings] = useState(initialServings);
  return (
    <div className="recipe-card">
      <div className="packing-head">
        <h3>{recipe.name}</h3>
        <span>
          {recipe.minutes} min · {recipe.level}
        </span>
      </div>
      <div className="choice">
        <strong>Servings</strong>
        <ServingsStepper
          label="servings"
          value={servings}
          onChange={setServings}
        />
      </div>
      <RecipeActions
        recipe={recipe}
        servings={servings}
        onServingsChange={setServings}
        plans={plans}
      />
      <div className="recipe-columns">
        <div>
          <h4>Ingredients</h4>
          <ul aria-live="polite">
            {scaleIngredients(recipe, servings).map((ingredient, index) => (
              <li key={index}>{ingredient}</li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Method</h4>
          <ol>
            {recipe.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
      <RecipeShopping eggsNeeded={recipe.eggs * servings} />
    </div>
  );
}
