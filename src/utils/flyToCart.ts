import { prefersReducedMotion } from "./motion";

// Flies a small label from the box to the cart button, then calls `onArrive`.
// Returns false when there is nothing to animate.
export function flyToCart(box: HTMLElement | null, onArrive: () => void) {
  const cartButton = document.querySelector("header .cart");
  if (!box?.animate || !cartButton || prefersReducedMotion()) return false;

  const from = box.getBoundingClientRect();
  const to = cartButton.getBoundingClientRect();
  const startX = from.left + from.width / 2;
  const startY = from.top + from.height / 2;
  const moveX = to.left + to.width / 2 - startX;
  const moveY = to.top - startY;

  const label = document.createElement("span");
  label.className = "flying-pack";
  label.textContent = "Yolkfolk";
  label.style.left = startX + "px";
  label.style.top = startY + "px";
  document.body.append(label);

  const flight = label.animate(
    [
      { transform: "rotate(-8deg)" },
      {
        transform: `translate(${moveX}px, ${moveY}px) scale(.25)`,
        opacity: 0.4,
      },
    ],
    { duration: 520, easing: "ease-in" },
  );
  flight.onfinish = () => {
    label.remove();
    onArrive();
  };
  flight.oncancel = () => label.remove();
  return true;
}
