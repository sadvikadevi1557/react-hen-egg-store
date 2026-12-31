type Point = [x: number, y: number];

const POINTS = 28;

// The outline of an egg in the pan, as an SVG path around 0,0. `spread` goes
// from 0, a drop of egg, to 1, an uneven round shape that fills the pan.
export function getEggOutline(spread: number) {
  const mix = (from: number, to: number) => from + (to - from) * spread;
  const points = Array.from({ length: POINTS }, (_, i): Point => {
    const angle = (i / POINTS) * 2 * Math.PI;
    const wave =
      1 +
      spread * (0.04 * Math.sin(angle * 3 + 1) + 0.025 * Math.sin(angle * 7));
    return [
      Math.cos(angle) * mix(57, 146) * wave,
      Math.sin(angle) * mix(74, 124) * wave,
    ];
  });
  // Curve through the middle of every two points for a smooth outline.
  const middle = ([ax, ay]: Point, [bx, by]: Point) =>
    ((ax + bx) / 2).toFixed(1) + " " + ((ay + by) / 2).toFixed(1);
  const curves = points.map(
    ([x, y], i) =>
      `Q${x.toFixed(1)} ${y.toFixed(1)} ${middle([x, y], points[(i + 1) % POINTS])}`,
  );
  return "M" + middle(points[POINTS - 1], points[0]) + curves.join("") + "Z";
}
