export const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion() {
  return Boolean(window.matchMedia?.(reducedMotionQuery).matches);
}
