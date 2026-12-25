import { useRef, useState } from "react";

const DRAG_DISTANCE = 7; // Smaller moves count as a tap.

// Finds which tray spot is under the pointer.
function getSpotUnder(event) {
  const spot = document
    .elementFromPoint(event.clientX, event.clientY)
    ?.closest("[data-cup]");
  return spot ? Number(spot.dataset.cup) : null;
}

// Drags eggs with a mouse, pen or finger. An egg is { kind, source }, where
// `source` is its spot in the tray, or null when it comes from the palette.
export function useEggDrag(onDrop) {
  const [draggedEgg, setDraggedEgg] = useState(null);
  const [targetSpot, setTargetSpot] = useState(null);
  const startRef = useRef(null);
  // The browser sends a click after every drag. This tells us to ignore it.
  const isDraggingRef = useRef(false);

  function reset() {
    startRef.current = null;
    setDraggedEgg(null);
    setTargetSpot(null);
  }

  function getDragHandlers(kind, source = null) {
    if (kind === null)
      return {
        onPointerDown() {
          isDraggingRef.current = false;
        },
      };
    return {
      onPointerDown(event) {
        if (event.button !== 0 || !event.isPrimary) return;
        isDraggingRef.current = false;
        startRef.current = {
          kind,
          source,
          x: event.clientX,
          y: event.clientY,
        };
        event.currentTarget.setPointerCapture?.(event.pointerId);
      },
      onPointerMove(event) {
        const start = startRef.current;
        if (!start || !event.isPrimary) return;
        const { clientX: x, clientY: y } = event;
        const distance = Math.hypot(x - start.x, y - start.y);
        if (!isDraggingRef.current && distance < DRAG_DISTANCE) return;
        isDraggingRef.current = true;
        setDraggedEgg({ ...start, x, y });
        setTargetSpot(getSpotUnder(event));
      },
      onPointerUp(event) {
        const start = startRef.current;
        if (!start || !event.isPrimary) return;
        if (isDraggingRef.current) {
          const spot = getSpotUnder(event);
          if (spot !== null) onDrop(spot, start);
          setTimeout(() => {
            isDraggingRef.current = false;
          }, 0);
        }
        reset();
      },
      onPointerCancel() {
        isDraggingRef.current = false;
        reset();
      },
    };
  }

  return {
    draggedEgg,
    targetSpot,
    getDragHandlers,
    wasDragged: () => isDraggingRef.current,
  };
}
