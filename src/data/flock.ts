export interface Hen {
  name: string;
  title: string;
  story: string;
  bodyColor: string;
  tailColor: string;
  left: number;
  top: number;
}

export interface Sky {
  name: string;
  top: string;
  bottom: string;
  grass: string;
  farField: string;
  nearField: string;
  sun: { x: number; y: number };
}

// Each hen lays the shell with the same position in data/products.ts.
// `left` and `top` are her place in the pasture, in percent.
export const flock: Hen[] = [
  {
    name: "Henrietta",
    title: "The early riser",
    story:
      "First out of the coop and always first to find the breakfast grain.",
    bodyColor: "#fff9e7",
    tailColor: "#244e3b",
    left: 19,
    top: 53,
  },
  {
    name: "Pearl",
    title: "The quiet one",
    story: "Her favorite spot is a patch of shade under the apple tree.",
    bodyColor: "#fffdf5",
    tailColor: "#9baea7",
    left: 47,
    top: 47,
  },
  {
    name: "Misty",
    title: "The explorer",
    story: "She follows butterflies all the way to the far fence.",
    bodyColor: "#a7cfce",
    tailColor: "#355d65",
    left: 77,
    top: 55,
  },
  {
    name: "Olive",
    title: "The gardener",
    story: "Wherever a new green shoot appears, Olive is there to inspect it.",
    bodyColor: "#afb980",
    tailColor: "#455735",
    left: 29,
    top: 77,
  },
  {
    name: "Cocoa",
    title: "The sunbather",
    story: "A warm patch of dust and a long afternoon are her idea of bliss.",
    bodyColor: "#b97143",
    tailColor: "#563728",
    left: 58,
    top: 75,
  },
  {
    name: "Daisy",
    title: "The greeter",
    story: "She always comes running when the garden gate opens.",
    bodyColor: "#f1bc9d",
    tailColor: "#a04f37",
    left: 84,
    top: 82,
  },
  {
    name: "Clover",
    title: "The daydreamer",
    story: "She watches the clouds drift by from the clover patch.",
    bodyColor: "#b7d8bc",
    tailColor: "#44684b",
    left: 11,
    top: 84,
  },
];

export const skies: Sky[] = [
  {
    name: "Sunrise",
    top: "#ffbb7d",
    bottom: "#ffe9b0",
    grass: "#a3bd63",
    farField: "#acbf61",
    nearField: "#83a750",
    sun: { x: 134, y: 130 },
  },
  {
    name: "Daylight",
    top: "#9edbd8",
    bottom: "#fff4c7",
    grass: "#91bd65",
    farField: "#acbf61",
    nearField: "#83a750",
    sun: { x: 410, y: 82 },
  },
  {
    name: "Sunset",
    top: "#9b7caa",
    bottom: "#ffb77c",
    grass: "#779355",
    farField: "#607946",
    nearField: "#475e37",
    sun: { x: 665, y: 136 },
  },
];
export const DAYLIGHT = 1;
