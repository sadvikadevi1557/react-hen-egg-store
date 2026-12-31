// Turns the story progress (0 to 1) into positions in the illustration, which
// is 680 wide and 550 high. The numbers were chosen by eye.
const SCENE_HEIGHT = 620; // Far enough to move a scene out of view.

// Goes from 0 to 1 while progress moves from `start` to `end`, with a soft
// start and stop.
function ease(progress: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// Goes from 0 up to 1 and back to 0 while `t` moves from 0 to 1.
const arc = (t: number) => Math.sin(Math.PI * t);

function getStage(progress: number) {
  if (progress < 0.29) return 0;
  return progress < 0.62 ? 1 : 2;
}

export function getSceneLayout(progress: number) {
  // From the nest to the bowl. This half ends at progress 0.5.
  const during = (start: number, end: number) => ease(progress, start, end);
  // From the bowl to the pan. Here 0 is the bowl and 1 is the finished dish.
  const cooking = progress * 2 - 1;
  const then = (start: number, end: number) => ease(cooking, start, end);

  const fall = during(0.06, 0.48);
  const toPan = then(0.12, 0.34); // the view moves from the bowl to the pan
  const overPan = then(0.45, 0.53); // from the edge to the middle of the pan
  const taps = then(0.33, 0.37) - 0.45 * arc(then(0.37, 0.42)); // tap, tap
  const jolt = arc(then(0.365, 0.395)) + arc(then(0.415, 0.45));

  return {
    stage: getStage(progress),

    // Vertical position of each scene. 0 is in view.
    farm: -SCENE_HEIGHT * during(0.09, 0.45),
    bowl: SCENE_HEIGHT * (1 - during(0.1, 0.39)) - SCENE_HEIGHT * toPan,
    pan: SCENE_HEIGHT * (1 - toPan) + 5 * jolt,

    // Position of the egg.
    x:
      236 +
      104 * fall -
      36 * arc(fall) -
      177 * then(0.02, 0.2) + // moves over the edge of the pan
      177 * overPan,
    y:
      397 +
      44 * during(0.01, 0.12) - // slides off the nest
      288 * during(0.12, 0.33) + // rises above the bowl
      116 * during(0.33, 0.46) - // drops into the bowl
      12 * arc(during(0.46, 0.5)) - // bounces
      207 * then(0, 0.13) + // hops out of the bowl
      56 * taps + // knocks on the edge of the pan
      2 * overPan,
    spin: 14 + 346 * fall - 25 * then(0.05, 0.2) + 25 * overPan,
    isAboveBowl: cooking >= 0.11, // the egg passes in front of the glass
    isCracked: cooking >= 0.415, // the second tap leaves a crack

    crack: then(0.53, 0.61), // how far the shell is open
    shell: 1 - then(0.68, 0.78), // how visible the empty shell is
    drop: 181 * then(0.55, 0.65), // how far the egg fell out of its shell

    spread: then(0.64, 0.78), // the raw egg runs out over the pan
    cook: then(0.68, 0.86), // the egg sets
    serve: then(0.86, 1), // the egg turns into the finished dish

    lift: arc(during(0, 0.15)), // the hen stands up
  };
}
