// Turns the story progress (0 to 1) into positions in the illustration, which
// is 680 wide and 550 high. The numbers were chosen by eye.
const SCENE_HEIGHT = 620; // Far enough to move a scene out of view.

// Goes from 0 to 1 while progress moves from `start` to `end`, with a soft
// start and stop.
function ease(progress, start, end) {
  const t = Math.min(1, Math.max(0, (progress - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// Goes from 0 up to 1 and back to 0 while `t` moves from 0 to 1.
const arc = (t) => Math.sin(Math.PI * t);

function getStage(progress) {
  if (progress < 0.29) return 0;
  return progress < 0.72 ? 1 : 2;
}

export function getSceneLayout(progress) {
  const during = (start, end) => ease(progress, start, end);
  const fall = during(0.06, 0.48); // from the nest into the bowl
  const pour = during(0.55, 0.94); // from the bowl into the pan

  return {
    stage: getStage(progress),

    // Vertical position of each scene. 0 is in view.
    farm: -SCENE_HEIGHT * during(0.09, 0.45),
    bowl:
      SCENE_HEIGHT * (1 - during(0.1, 0.39)) - SCENE_HEIGHT * during(0.59, 0.9),
    pan: SCENE_HEIGHT * (1 - during(0.61, 0.95)),

    // Position of the egg.
    x: 236 + 104 * fall - 36 * arc(fall) + 62 * arc(pour),
    y:
      397 +
      44 * during(0.01, 0.12) - // slides off the nest
      288 * during(0.12, 0.33) + // rises above the bowl
      116 * during(0.33, 0.46) - // drops into the bowl
      12 * arc(during(0.46, 0.51)) - // bounces
      137 * during(0.56, 0.73) + // rises out of the bowl
      176 * during(0.73, 0.93), // drops into the pan
    spin: 14 + 346 * fall,

    crack: during(0.605, 0.72), // how far the shell is open
    reveal: during(0.87, 0.99), // how much of the dish is visible
    lift: arc(during(0, 0.15)), // the hen stands up
  };
}
