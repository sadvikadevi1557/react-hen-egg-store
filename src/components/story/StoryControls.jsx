import React from "react";
import { shells } from "../../data/products";
import { dishes, scenes, storyShells } from "../../data/story";

export function ShellPicker({ colors, onToggle, onSurprise }) {
  return (
    <div className="pickers" role="group" aria-label="Shell colors">
      {storyShells.map((kind) => (
        <button
          key={kind}
          aria-pressed={colors.includes(kind)}
          onClick={() => onToggle(kind)}
        >
          <b style={{ background: shells[kind].shell[1] }} />
          {shells[kind].id}
        </button>
      ))}
      <button onClick={onSurprise}>Surprise me</button>
    </div>
  );
}

export function DishPicker({ dish, onChange }) {
  return (
    <div className="pickers" role="group" aria-label="Breakfast">
      {dishes.map((option) => (
        <button
          key={option.id}
          aria-pressed={dish === option}
          onClick={() => onChange(option)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Chapters({ stage, progress, goTo }) {
  return (
    <div className="chapters" role="group" aria-label="Egg story scenes">
      {scenes.map(({ name }, index) => (
        <button
          key={name}
          aria-pressed={stage === index}
          onClick={() => goTo(index)}
        >
          <span>0{index + 1}</span> {name}
        </button>
      ))}
      <div className="track">
        <div style={{ transform: `scaleX(${progress})` }} />
      </div>
      <button onClick={() => goTo((stage + 1) % scenes.length)}>
        {scenes[stage].nextLabel}
      </button>
    </div>
  );
}
