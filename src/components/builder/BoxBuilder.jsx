import React, { useEffect, useRef, useState } from "react";
import { useCart } from "../../context/CartContext";
import { blankDesign, wraps } from "../../data/cartonDesign";
import { DOZEN, SHELL, shells } from "../../data/products";
import { useEggDrag } from "../../hooks/useEggDrag";
import { parseList } from "../../hooks/useLocalStorage";
import { boxSummary } from "../../utils/box";
import {
  countShells,
  createDesignItem,
  emptyTray,
  fillFromPreset,
  placeEgg,
} from "../../utils/cartonDesign";
import { flyToCart } from "../../utils/flyToCart";
import { money } from "../../utils/format";
import { loadJson, saveJson } from "../../utils/storage";
import EggIcon from "../common/EggIcon";
import SectionHeading from "../common/SectionHeading";
import CartonCustomizer from "./CartonCustomizer";
import EggTray from "./EggTray";
import MixPanel from "./MixPanel";
import SavedCartons from "./SavedCartons";
import ShellPalette from "./ShellPalette";

const STORAGE_KEY = "yolkfolk.designs.v1";
const NEW_CARTON = -1;
const CHOOSING_EGG = -1;

const loadSavedDesigns = () =>
  parseList(loadJson(STORAGE_KEY)).filter(createDesignItem);

function getHint(movingSpot, activeKind) {
  if (movingSpot === CHOOSING_EGG) return "Select a packed egg.";
  if (movingSpot !== null) return "Choose a destination to move or swap.";
  return (
    shells[activeKind].name + " · Drag or tap to fill. Tap an egg to remove it."
  );
}

function getBoxStatus(remaining, isClosed) {
  if (remaining) return remaining + " more to fill";
  return isClosed ? "All packed and ready!" : "Box complete";
}

export default function BoxBuilder({ mixRequest }) {
  const [tray, setTray] = useState(emptyTray(DOZEN));
  const [options, setOptions] = useState(blankDesign);
  const [activeKind, setActiveKind] = useState(SHELL.brown);
  const [isClosed, setIsClosed] = useState(false);
  // null, CHOOSING_EGG, or the spot of the egg that is being moved.
  const [movingSpot, setMovingSpot] = useState(null);
  const [savedDesigns, setSavedDesigns] = useState(loadSavedDesigns);
  const [editingIndex, setEditingIndex] = useState(NEW_CARTON);
  const [feedback, setFeedback] = useState("");
  const boxRef = useRef(null);
  const drag = useEggDrag(dropEgg);
  const { dispatch, openCart } = useCart();

  // Everything below is worked out from the tray, so it is always in sync.
  const size = tray.length;
  const counts = countShells(tray);
  const { filled, price } = boxSummary(size, counts);
  const remaining = size - filled;
  const design = { ...options, slots: tray };
  const item = createDesignItem(design);

  // The story section can send a mix, as a number of eggs per shell.
  useEffect(() => {
    if (!mixRequest) return;
    updateTray(mixRequest.flatMap((count, kind) => Array(count).fill(kind)));
    setEditingIndex(NEW_CARTON);
    setOptions(blankDesign);
  }, [mixRequest]);

  // A full tray closes itself, unless the user is only moving eggs around.
  function updateTray(nextTray, { closeWhenFull = true } = {}) {
    setTray(nextTray);
    setIsClosed(closeWhenFull && !nextTray.includes(null));
    setMovingSpot(null);
    setFeedback("");
  }
  function startOver() {
    updateTray(emptyTray(size));
    setOptions(blankDesign);
    setEditingIndex(NEW_CARTON);
  }
  function changeSize(nextSize) {
    if (nextSize === size) return;
    const eggs = tray.filter((kind) => kind !== null);
    updateTray([...eggs, ...emptyTray(nextSize - filled)]);
  }

  // A negative amount removes the last egg of that shell.
  function addEggs(kind, amount) {
    const nextTray = [...tray];
    if (amount < 0) nextTray[nextTray.lastIndexOf(kind)] = null;
    for (let n = 0; n < amount; n++) nextTray[nextTray.indexOf(null)] = kind;
    updateTray(nextTray);
    setActiveKind(kind);
  }
  function handleSpotClick(spot) {
    const isEmpty = tray[spot] === null;
    if (movingSpot === CHOOSING_EGG) {
      if (!isEmpty) setMovingSpot(spot);
    } else if (movingSpot !== null) {
      updateTray(placeEgg(tray, spot, tray[movingSpot], movingSpot), {
        closeWhenFull: false,
      });
    } else if (isEmpty) {
      updateTray(placeEgg(tray, spot, activeKind));
    } else {
      updateTray(tray.map((kind, i) => (i === spot ? null : kind)));
    }
  }
  function dropEgg(spot, { kind, source }) {
    const nextTray = placeEgg(tray, spot, kind, source);
    if (nextTray === tray)
      setFeedback("Choose an empty spot or drag a packed egg to swap.");
    else updateTray(nextTray, { closeWhenFull: source === null });
  }

  function updateSavedDesigns(designs, message) {
    setSavedDesigns(designs);
    setFeedback(
      saveJson(STORAGE_KEY, designs)
        ? message
        : "Browser storage unavailable. Changes last for this visit.",
    );
  }
  function saveCarton() {
    const index =
      editingIndex === NEW_CARTON ? savedDesigns.length : editingIndex;
    const designs = [...savedDesigns];
    designs[index] = item.design;
    setEditingIndex(index);
    updateSavedDesigns(designs, "Saved to My cartons.");
  }
  function editCarton(index) {
    const { slots, ...savedOptions } = savedDesigns[index];
    setEditingIndex(index);
    setOptions(savedOptions);
    updateTray(slots);
    boxRef.current.scrollIntoView?.({ block: "center" });
  }
  function deleteCarton(index) {
    updateSavedDesigns(
      savedDesigns.filter((_, i) => i !== index),
      "Carton removed.",
    );
    setEditingIndex(NEW_CARTON);
  }

  function addToCart(product) {
    const isFlying = flyToCart(boxRef.current, openCart);
    dispatch({ type: "add", item: product });
    if (!isFlying) openCart();
  }

  return (
    <section
      id="builder"
      className="wrap workshop"
      aria-labelledby="build-title"
    >
      <SectionHeading>The carton studio</SectionHeading>
      <h2 id="build-title">Build a box.</h2>
      <p>
        Choose a mix or place each egg yourself. Finish with a label and a
        little note.
      </p>
      <div className="studio-grid">
        <MixPanel
          size={size}
          counts={counts}
          filled={filled}
          activeKind={activeKind}
          drag={drag}
          onSizeChange={changeSize}
          onPreset={(name) => updateTray(fillFromPreset(size, name))}
          onSelectKind={setActiveKind}
          onAddEggs={addEggs}
        />
        <div className="studio-preview">
          <div
            className="packing"
            style={{ "--wrap": wraps[options.wrap].color }}
          >
            <div className="packing-head">
              <strong>
                {filled} of {size} filled
              </strong>
              <button className="text-link" onClick={startOver}>
                Start over
              </button>
            </div>
            {!isClosed && (
              <>
                <ShellPalette
                  activeKind={activeKind}
                  drag={drag}
                  onSelect={(kind) => {
                    setActiveKind(kind);
                    setMovingSpot(null);
                  }}
                />
                <p>{getHint(movingSpot, activeKind)}</p>
              </>
            )}
            <EggTray
              ref={boxRef}
              design={design}
              isClosed={isClosed}
              drag={drag}
              movingSpot={movingSpot}
              onSpotClick={handleSpotClick}
            />
            <div className="packing-head" role="status">
              <strong>{getBoxStatus(remaining, isClosed)}</strong>
              <h3>{money(price)}</h3>
            </div>
            <div className="edit-row">
              {isClosed ? (
                <button onClick={() => setIsClosed(false)}>Reopen box</button>
              ) : (
                <>
                  <button
                    disabled={!filled}
                    onClick={() =>
                      setMovingSpot(movingSpot === null ? CHOOSING_EGG : null)
                    }
                  >
                    {movingSpot === null ? "Move an egg" : "Cancel move"}
                  </button>
                  {item && (
                    <button
                      onClick={() => {
                        setMovingSpot(null);
                        setIsClosed(true);
                      }}
                    >
                      Close lid
                    </button>
                  )}
                </>
              )}
              <button disabled={!item} onClick={saveCarton}>
                {editingIndex === NEW_CARTON
                  ? "Save carton"
                  : "Update saved carton"}
              </button>
            </div>
            <button
              className="primary"
              disabled={!item}
              onClick={() => {
                setIsClosed(true);
                addToCart(item);
              }}
            >
              Add custom box to cart <span>+</span>
            </button>
            <div role="status">{feedback}</div>
          </div>
          <CartonCustomizer
            design={design}
            showLid={!isClosed}
            onChange={(changes) => setOptions({ ...options, ...changes })}
          />
        </div>
      </div>
      <SavedCartons
        designs={savedDesigns}
        onEdit={editCarton}
        onReorder={addToCart}
        onDelete={deleteCarton}
      />
      {drag.draggedEgg && (
        <div
          className="ghost-egg"
          style={{ left: drag.draggedEgg.x, top: drag.draggedEgg.y }}
          aria-hidden="true"
        >
          <EggIcon kind={drag.draggedEgg.kind} />
        </div>
      )}
    </section>
  );
}
