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
      "Four brown, four white and four blue hen eggs in one carton. An easy way to try our original shell colors.",
    price: 745,
    color: "#ecd8c4",
  },
];

// Keep per-dozen prices for the planner and box builder.
const duos = [
  {
    id: "pearl-meadow",
    name: "Pearl & Meadow",
    kinds: [1, 2],
    price: 700,
    color: "#d6e5eb",
    description: "Half Pearl Whites and half Meadow Blues. Smooth white shells paired with softly speckled blue eggs.",
  },
  {id:"brunch", name:"Brunch Duo", kinds:[2,0], price:750, color:"#f4d8b6",
    description:"Equal parts meadow blue and chestnut brown eggs for a weekend brunch."},
  {id:"bakers", name:"Baker’s Pair", kinds:[0,1], price:625, color:"#e2e3c6",
    description:"Half pearl white and half chestnut brown eggs for baking."},
];
// Indices 0–2 also identify the original custom-box shells.
const singles = [
  {id:"olive", name:"Olive Greens", price:895, color:"#ede6c4", shell:["#ebefbb","#9fa765","#49552c"], description:"Mossy olive shells with a soft satin glow."},
  {id:"cocoa", name:"Cocoa Browns", price:925, color:"#f2d4bf", shell:["#efbb92","#874830","#441e16"], description:"Deep chocolate shells dotted with fine freckles."},
  {id:"blush", name:"Blush Creams", price:725, color:"#efdcd7", shell:["#fff6e7","#edc1b1","#b87666"], description:"Warm cream shells with a hint of rose."},
  {id:"mint", name:"Sage & Mint", price:850, color:"#d9e8db", shell:["#fcfff1","#b2d6b4","#598467"], description:"Pale green shells with a cool mint finish."},
];
export const shells = [...products.slice(0,3), ...singles];

// Each recipe describes a six-egg repeat. Larger trays repeat the same ratios.
const collections = [
  ["rainbow","Rainbow Harvest","Signature",865,"#ffe4a1",[1,5,2,6,3,4],"Six shades, from soft pearl to dark cocoa."],
  ["pastel","Pastel Meadow","Signature",795,"#e0dbee",[5,1,6,2,5,2],"A pastel palette of blush, pearl, mint and blue."],
  ["breakfast","Breakfast Box","Everyday",610,"#f5e1ab",[1,1,0,1,1,0],"Four pearl whites and two browns in every six."],
  ["weekend","Weekend Brunch","Everyday",765,"#efcfb3",[0,2,0,1,2,5],"Brunch colors with a hint of blush."],
  ["family","Family Feast","Everyday",675,"#d9e3b9",[0,0,1,0,0,1],"Chestnut browns with a third pearl white."],
  ["discovery","Discovery Box","Everyday",835,"#dfdfcd",[0,4,3,2,5,1],"A sampler of six shells for curious cooks."],
  ["spring","Spring Blossom","Seasonal",820,"#f5d6db",[6,5,1,6,5,1],"A spring trio of mint, blush and white."],
  ["summer","Summer Sunrise","Seasonal",795,"#ffe3a3",[0,5,1,0,5,1],"Honey brown, warm blush and white for sunny mornings."],
  ["winter","Christmas Breakfast","Seasonal",885,"#d1e4d7",[3,1,4,1,3,4],"Olive, pearl and cocoa shells for a festive table."],
  ["valentine","Valentine’s Brunch","Seasonal",810,"#fad6da",[5,1,5,4,1,5],"A blush pink mix with pearl and cocoa accents."],
  ["easter","Easter Rainbow","Seasonal",890,"#e8def6",[6,1,5,2,3,0],"Six spring shades for the Easter table."],
  ["autumn","Autumn Harvest","Seasonal",880,"#efc79d",[0,3,4,0,3,4],"Chestnut, olive and cocoa in equal measure."],
].map(([id,name,group,price,color,pattern,description]) =>
  ({id,name,group,price,color,pattern,description}));

export const assortment = [...products, ...duos, ...singles, ...collections];
export function baseOf(item) {
  return assortment.find(p => p.id === (item.baseId ?? item.id));
}
export function shellPattern(item) {
  const base = baseOf(item);
  if (base.shell) return Array(6).fill(shells.indexOf(base));
  if (base.pattern) return base.pattern;
  const colors = base.kinds ?? [0,1,2];
  return Array.from({length:6}, (_,i) => colors[i % colors.length]);
}
export function composition(item) {
  const pattern = shellPattern(item);
  return shells.map((s,k) => {
    const count = pattern.filter(n => n===k).length * ((item.size ?? 12)/6);
    return count ? count+" "+s.id : null;
  }).filter(Boolean).join(" · ");
}
export const category = item => item.group ?? (item.shell ? "Single color" : "Signature");
export const catalog = [12, 6, 24].flatMap(size =>
  assortment.map(base => size===12 ? base : ({
    ...base, size, baseId: base.id,
    id: base.id + "-" + size,
    name: base.name + " · " + size,
    price: Math.round(base.price * size / 12),
    description: base.id==="mixed" ? "Equal parts brown, white and blue." :
      base.description.replace(/\. A (single-color|classic) dozen.*/, "."),
  }))
);
export function variant(item, size) {
  const id = item.baseId ?? item.id;
  return catalog.find(p => p.id === (size===12 ? id : id+"-"+size));
}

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
