import React, { useState } from "react";
import QuizDialog from "./QuizDialog";

export default function QuizButton({ onRecipe }) {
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
