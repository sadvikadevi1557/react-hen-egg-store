export const products = [
  {
    id: "brown",
    name: "Chestnut Browns",
    description:
      "Warm brown shells with tiny chestnut freckles. A single-color dozen for breakfast scrambles or a weekend frittata.",
    price: 650,
    color: "#f3dfb9",
    shell: ["#ffddb1", "#c47640", "#6c301a"],
  },
  {
    id: "white",
    name: "Pearl Whites",
    description:
      "Smooth pearl white shells with a satin finish. A classic dozen for baking cakes and whipping up meringues.",
    price: 575,
    color: "#d6e5d2",
    shell: ["#ffffff", "#faf7ef", "#afa594"],
  },
  {
    id: "blue",
    name: "Meadow Blues",
    description:
      "Pale blue-green shells with delicate speckles. A colorful choice for a brunch table or a gift carton.",
    price: 825,
    color: "#f6e8bf",
    shell: ["#f3ffef", "#a9ccc7", "#537477"],
  },
  {
    id: "mixed",
    name: "Farmhouse Mix",
    description:
      "Four brown, four white and four blue hen eggs in one carton. An easy way to try every shell color.",
    price: 745,
    color: "#ecd8c4",
  },
];

// Keep per-dozen prices for the planner and box builder.
const duos = [
  {
    id: "pearl-meadow",
    name: "Pearl & Meadow",
    kinds: [1, 2, 1],
    price: 700,
    color: "#d6e5eb",
    description: "Half Pearl Whites and half Meadow Blues. Smooth white shells paired with softly speckled blue eggs.",
  },
  {id:"brunch", name:"Brunch Duo", kinds:[2,0,2], price:750, color:"#f4d8b6",
    description:"Equal parts meadow blue and chestnut brown eggs for a weekend brunch."},
  {id:"bakers", name:"Baker’s Pair", kinds:[0,1,0], price:625, color:"#e2e3c6",
    description:"Half pearl white and half chestnut brown eggs for baking."},
];
export const assortment = [...products, ...duos];
export const catalog = [12, 6, 24].flatMap(size =>
  assortment.map(base => {
    if (size === 12) return base;
    const perColor = size / 3;
    return {
      ...base, size, baseId: base.id,
      id: base.id + "-" + size,
      name: base.name + " · " + size,
      price: Math.round(base.price * size / 12),
      description: base.kinds ? base.description : base.id === "mixed"
        ? perColor + " of each shell color: brown, white and blue."
        : base.description.split(". ")[0] + ". " +
          (size === 6 ? "A small carton for a weekend breakfast." : "A family pack for baking and brunch."),
    };
  })
);

export const money = (cents) => "$" + (cents / 100).toFixed(2);

const ramp = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
function smooth(p, a, b) {
  const t = ramp(p, a, b);
  return t * t * (3 - 2 * t);
}
export function journey(p) {
  const fall = smooth(p, 0.06, 0.48),
    pour = smooth(p, 0.55, 0.94);
  const reveal = smooth(p, 0.87, 0.99);
  return {
    stage: p < 0.29 ? 0 : p < 0.72 ? 1 : 2,
    farm: -620 * smooth(p, 0.09, 0.45),
    bowl: 620 * (1 - smooth(p, 0.1, 0.39)) - 620 * smooth(p, 0.59, 0.9),
    pan: 620 * (1 - smooth(p, 0.61, 0.95)),
    x:
      236 +
      104 * fall +
      62 * Math.sin(Math.PI * pour) -
      36 * Math.sin(Math.PI * fall),
    y:
      397 +
      44 * smooth(p, 0.01, 0.12) -
      288 * smooth(p, 0.12, 0.33) +
      116 * smooth(p, 0.33, 0.46) -
      12 * Math.sin(Math.PI * smooth(p, 0.46, 0.51)) -
      137 * smooth(p, 0.56, 0.73) +
      176 * smooth(p, 0.73, 0.93),
    spin: 14 + 346 * fall,
    crack: smooth(p, 0.605, 0.72),
    reveal,
    lift: Math.sin(Math.PI * smooth(p, 0, 0.15)),
  };
}
