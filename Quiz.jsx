import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { recommend } from "./studio";
import { Carton } from "./Carton";
import { Buy } from "./Cart";
import { money, composition, shells } from "./store";

const questions = [
  [
    "Who’s at the table?",
    ["Just me", "Two people", "A family", "A larger household"],
  ],
  [
    "What do you usually make?",
    ["Breakfast", "Baking", "Everyday meals", "A bit of everything"],
  ],
  [
    "Which shell catches your eye?",
    [...shells.map((s) => s.name), "A colorful mix"],
  ],
  [
    "What’s your budget per carton?",
    ["Under $5", "$5 to $8", "Over $8 to $12", "Any price"],
  ],
];
const pairings = [
  ["Garden omelette", "omelette"],
  ["Spinach frittata", "frittata"],
  ["Tomato scramble", "scramble"],
  ["Boiled egg toast", "toast"],
];
function Quiz({ close, onRecipe }) {
  const dialog = useRef(null),
    heading = useRef(null);
  const [answers, set] = useState([]);
  const i = answers.length;
  const match = i === 4 ? recommend(answers) : null;
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    heading.current.focus();
  }, [answers]);
  return (
    <dialog
      ref={dialog}
      className="detail guide-modal"
      aria-labelledby="quiz-title"
      onCancel={close}
    >
      <button className="close" aria-label="Close quiz" onClick={close}>
        ×
      </button>
      <div className="eyebrow">
        {match ? "Your carton match" : "Carton quiz · " + (i + 1) + " of 4"}
      </div>
      <h2 id="quiz-title" ref={heading} tabIndex={-1}>
        {match ? match.name : questions[i][0]}
      </h2>
      {match ? (
        <div className="match">
          <Carton product={match} />
          <strong>
            {match.size ?? 12} eggs · {money(match.price)}
          </strong>
          <p>{composition(match)}</p>
          <p>{match.description}</p>
          <p>
            For {questions[0][1][answers[0]].toLowerCase()}, we started with{" "}
            {[6, 12, 12, 24][answers[0]]} eggs and matched your cooking style
            and colors within budget.
          </p>
          <Buy item={match} />
          <Link
            className="text-link"
            to={"/eggs/" + match.id}
            state={{ fromShop: true }}
            onClick={close}
          >
            Explore your match ↗
          </Link>
          <a
            className="text-link"
            href="#recipes"
            onClick={() => {
              onRecipe?.({ id: pairings[answers[1]][1] });
              close();
            }}
          >
            Try {pairings[answers[1]][0]} ↓
          </a>
        </div>
      ) : (
        <div className="quiz-options">
          {questions[i][1].map((option, n) => (
            <button key={option} onClick={() => set([...answers, n])}>
              {i === 2 && (
                <i
                  style={{
                    background:
                      shells[n]?.shell[1] ||
                      "linear-gradient(120deg,#efbf93,#9fcfc7)",
                  }}
                />
              )}
              {option}
            </button>
          ))}
        </div>
      )}
      {i > 0 && (
        <button className="text-link" onClick={() => set(answers.slice(0, -1))}>
          ← Back
        </button>
      )}
      {match && (
        <button className="text-link" onClick={() => set([])}>
          Retake quiz
        </button>
      )}
    </dialog>
  );
}
export default function QuizButton({ onRecipe }) {
  const [open, set] = useState(false);
  return (
    <>
      <button className="quiz-launch" onClick={() => set(true)}>
        ✦ Find my carton
      </button>
      {open && <Quiz close={() => set(false)} onRecipe={onRecipe} />}
    </>
  );
}
