import { useState } from "react";
import type { Recipe } from "../../types";
import { scaleIngredients } from "../../utils/planning";
import { toggleItem } from "../../utils/toggleItem";
import Modal, { CloseButton } from "../common/Modal";
import SectionHeading from "../common/SectionHeading";
import CookingTimer from "./CookingTimer";
import ServingsStepper from "./ServingsStepper";
import StepArt from "./StepArt";

interface IngredientChecklistProps {
  ingredients: string[];
  checked: number[]; // Positions in `ingredients`.
  onToggle: (index: number) => void;
}

function IngredientChecklist({
  ingredients,
  checked,
  onToggle,
}: IngredientChecklistProps) {
  return (
    <details>
      <summary>
        Ingredients · {checked.length}/{ingredients.length}
      </summary>
      {ingredients.map((ingredient, index) => (
        <label key={index}>
          <input
            type="checkbox"
            checked={checked.includes(index)}
            onChange={() => onToggle(index)}
          />{" "}
          {ingredient}
        </label>
      ))}
    </details>
  );
}

interface CookingModeProps {
  recipe: Recipe;
  servings: number;
  onServingsChange: (servings: number) => void;
  onClose: () => void;
}

export default function CookingMode({
  recipe,
  servings,
  onServingsChange,
  onClose,
}: CookingModeProps) {
  const [step, setStep] = useState(0);
  const [checked, setChecked] = useState<number[]>([]);
  const stepCount = recipe.steps.length;
  const isLastStep = step === stepCount - 1;
  const isDone = step === stepCount;

  function getNextLabel() {
    if (isDone) return "Done";
    return isLastStep ? "Finish" : "Next step →";
  }

  return (
    <Modal
      className="detail guide-modal cook"
      labelledBy="cook-name"
      onClose={onClose}
    >
      <CloseButton label="Exit cooking mode" onClick={onClose} />
      <SectionHeading withLine={false}>
        Cooking mode · {recipe.minutes} min
      </SectionHeading>
      <h2 id="cook-name">{recipe.name}</h2>
      <div className="packing-head">
        Servings{" "}
        <ServingsStepper
          label="cooking servings"
          value={servings}
          onChange={(next) => {
            onServingsChange(next);
            setChecked([]);
          }}
        />
      </div>
      <IngredientChecklist
        ingredients={scaleIngredients(recipe, servings)}
        checked={checked}
        onToggle={(index) => setChecked(toggleItem(checked, index))}
      />
      <div key={step} className="step-art">
        <StepArt recipe={recipe} step={step} />
      </div>
      <progress value={step + 1} max={stepCount} />
      <div aria-live="polite">
        <strong>
          {isDone
            ? "Breakfast is ready!"
            : "Step " + (step + 1) + " of " + stepCount}
        </strong>
        <p>
          {isDone
            ? "Enjoy your " + recipe.name.toLowerCase() + "."
            : recipe.steps[step]}
        </p>
      </div>
      <CookingTimer />
      <div className="packing-head">
        <button
          className="text-link"
          disabled={step === 0}
          onClick={() => setStep(step - 1)}
        >
          ← Previous
        </button>
        <button
          className="primary"
          onClick={() => (isDone ? onClose() : setStep(step + 1))}
        >
          {getNextLabel()}
        </button>
      </div>
    </Modal>
  );
}
