import { useRef, useState } from "react";
import { DAYLIGHT, flock, skies } from "../../data/flock";
import SectionHeading from "../common/SectionHeading";
import BasketSlot from "./BasketSlot";
import Bird from "./Bird";
import HenCard from "./HenCard";
import Pasture from "./Pasture";

const grains = [0, 1, 2, 3, 4];

function Grain() {
  return (
    <span className="grain">
      {grains.map((n) => (
        <i
          key={n}
          style={{ left: n * 20 + "%", animationDelay: n * 0.07 + "s" }}
        />
      ))}
    </span>
  );
}

// A small game: feed each hen, then collect her egg. Hens are identified by
// their position in the flock.
export default function Flock() {
  const [selected, setSelected] = useState(0);
  const [skyIndex, setSkyIndex] = useState(DAYLIGHT);
  const [fedHens, setFedHens] = useState<number[]>([]);
  const [collectedEggs, setCollectedEggs] = useState<number[]>([]);
  const birdsRef = useRef<(HTMLElement | null)[]>([]);

  const sky = skies[skyIndex];
  const isFed = fedHens.includes(selected);
  const isCollected = collectedEggs.includes(selected);
  const isGameOver = collectedEggs.length === flock.length;

  function playAgain() {
    setFedHens([]);
    setCollectedEggs([]);
    setSelected(0);
  }
  function visitNextHen() {
    setSelected(flock.findIndex((_, index) => !collectedEggs.includes(index)));
  }
  function getNextAction() {
    if (isGameOver) return { label: "Play again", run: playAgain };
    if (isCollected) return { label: "Visit next hen", run: visitNextHen };
    if (isFed)
      return {
        label: "Collect egg",
        run: () => setCollectedEggs([...collectedEggs, selected]),
      };
    return {
      label: "Scatter grain",
      run: () => setFedHens([...fedHens, selected]),
    };
  }
  const nextAction = getNextAction();

  return (
    <section className="wrap flock-section" id="flock">
      <SectionHeading>Yolkfolk farm</SectionHeading>
      <div className="flock-title">
        <h2>Meet the flock.</h2>
        <div className="studio-pills">
          {skies.map(({ name }, index) => (
            <button
              key={name}
              aria-pressed={skyIndex === index}
              onClick={() => setSkyIndex(index)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="pasture">
        <div
          className="field-art"
          style={{
            background: `linear-gradient(${sky.top},${sky.bottom} 58%)`,
          }}
        >
          <Pasture sky={sky} />
          {flock.map((hen, index) => {
            const hasEaten = fedHens.includes(index);
            return (
              <button
                aria-label={"Meet " + hen.name}
                key={hen.name}
                className="field-bird"
                ref={(node) => {
                  birdsRef.current[index] = node;
                }}
                data-fed={hasEaten}
                style={{ left: hen.left + "%", top: hen.top + "%" }}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
              >
                {/* A new key restarts the pecking animation. */}
                <Bird
                  key={hasEaten ? "feeding" : "waiting"}
                  hen={hen}
                  isSelected={index === selected}
                />
                {hasEaten && <Grain />}
              </button>
            );
          })}
        </div>
        <HenCard
          hen={flock[selected]}
          kind={selected}
          actionLabel={nextAction.label}
          onAction={nextAction.run}
        >
          <div className="farm-basket" role="status">
            Basket · {collectedEggs.length}/{flock.length}
            {isGameOver ? " · All colors collected!" : ""}
            <div>
              {flock.map((hen, index) => (
                <BasketSlot
                  key={hen.name}
                  kind={index}
                  isFilled={collectedEggs.includes(index)}
                  birdsRef={birdsRef}
                />
              ))}
            </div>
          </div>
        </HenCard>
      </div>
      <p>
        Pick a hen, scatter grain and collect her virtual egg. These farm
        characters are fictional. Your basket is separate from your cart.
      </p>
    </section>
  );
}
