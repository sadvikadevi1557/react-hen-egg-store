import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { shells } from "../../data/products";
import {
  COLOR_QUESTION,
  questions,
  recipeByPurpose,
  sizeByHousehold,
} from "../../data/quiz";
import type { Product, RecipeRequest } from "../../types";
import { describeContents } from "../../utils/catalog";
import { money } from "../../utils/format";
import { recommendCarton } from "../../utils/recommend";
import BuyButton from "../common/BuyButton";
import Carton from "../common/Carton";
import Modal, { CloseButton } from "../common/Modal";
import SectionHeading from "../common/SectionHeading";

const MIXED_SWATCH = "linear-gradient(120deg,#efbf93,#9fcfc7)";

interface QuestionProps {
  number: number;
  onAnswer: (optionIndex: number) => void;
}

function Question({ number, onAnswer }: QuestionProps) {
  return (
    <div className="quiz-options">
      {questions[number].options.map((option, index) => (
        <button key={option} onClick={() => onAnswer(index)}>
          {number === COLOR_QUESTION && (
            <i
              style={{ background: shells[index]?.shell[1] ?? MIXED_SWATCH }}
            />
          )}
          {option}
        </button>
      ))}
    </div>
  );
}

interface QuizDialogProps {
  onClose: () => void;
  onRecipe?: (request: RecipeRequest) => void;
}

interface MatchProps extends QuizDialogProps {
  carton: Product;
  household: number; // The answer to the first question.
  recipe: { id: string; name: string };
}

function Match({ carton, household, recipe, onRecipe, onClose }: MatchProps) {
  return (
    <div className="match">
      <Carton product={carton} />
      <strong>
        {carton.size} eggs · {money(carton.price)}
      </strong>
      <p>{describeContents(carton)}</p>
      <p>{carton.description}</p>
      <p>
        For {questions[0].options[household].toLowerCase()}, we started with{" "}
        {sizeByHousehold[household]} eggs and matched your cooking style and
        colors within budget.
      </p>
      <BuyButton item={carton} />
      <Link
        className="text-link"
        to={"/eggs/" + carton.id}
        state={{ fromShop: true }}
        onClick={onClose}
      >
        Explore your match ↗
      </Link>
      <a
        className="text-link"
        href="#recipes"
        onClick={() => {
          onRecipe?.({ id: recipe.id });
          onClose();
        }}
      >
        Try {recipe.name} ↓
      </a>
    </div>
  );
}

export default function QuizDialog({ onClose, onRecipe }: QuizDialogProps) {
  // The number of answers is also the number of the current question.
  const [answers, setAnswers] = useState<number[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const number = answers.length;
  const match = number === questions.length ? recommendCarton(answers) : null;
  const [household, purpose] = answers;

  useEffect(() => {
    headingRef.current?.focus();
  }, [answers]);

  return (
    <Modal
      className="detail guide-modal"
      labelledBy="quiz-title"
      onClose={onClose}
    >
      <CloseButton label="Close quiz" onClick={onClose} />
      <SectionHeading withLine={false}>
        {match
          ? "Your carton match"
          : "Carton quiz · " + (number + 1) + " of " + questions.length}
      </SectionHeading>
      <h2 id="quiz-title" ref={headingRef} tabIndex={-1}>
        {match ? match.name : questions[number].title}
      </h2>
      {match ? (
        <Match
          carton={match}
          household={household}
          recipe={recipeByPurpose[purpose]}
          onRecipe={onRecipe}
          onClose={onClose}
        />
      ) : (
        <Question
          number={number}
          onAnswer={(index) => setAnswers([...answers, index])}
        />
      )}
      {number > 0 && (
        <button
          className="text-link"
          onClick={() => setAnswers(answers.slice(0, -1))}
        >
          ← Back
        </button>
      )}
      {match && (
        <button className="text-link" onClick={() => setAnswers([])}>
          Retake quiz
        </button>
      )}
    </Modal>
  );
}
