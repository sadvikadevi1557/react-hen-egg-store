import { useState } from "react";
import type { RecipeRequest } from "../../types";
import QuizDialog from "./QuizDialog";

interface QuizButtonProps {
  onRecipe?: (request: RecipeRequest) => void;
}

export default function QuizButton({ onRecipe }: QuizButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button className="quiz-launch" onClick={() => setIsOpen(true)}>
        ✦ Find my carton
      </button>
      {isOpen && (
        <QuizDialog onClose={() => setIsOpen(false)} onRecipe={onRecipe} />
      )}
    </>
  );
}
