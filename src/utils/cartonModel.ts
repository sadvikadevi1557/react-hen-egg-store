import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { wraps } from "../data/cartonDesign";
import { shells } from "../data/products";
import type { CartonDesign, Tray } from "../types";
import { createLabelTexture } from "./cartonLabel";

// Builds the 3D carton from simple shapes. x is left to right, y is up and
// z is towards the viewer. The sizes were chosen by eye.

type Position = [x: number, y: number, z: number];
type Dimensions = [width: number, height: number, depth: number];

interface CartonShape {
  columns: number;
  rows: number;
  width: number;
  depth: number;
}

interface CartonMaterials {
  pulp: THREE.Material;
  darkPulp: THREE.Material;
  cream: THREE.Material;
}

const SPACING = 1.08; // Distance between two eggs.

function createMaterial(color: THREE.ColorRepresentation, roughness = 0.9) {
  return new THREE.MeshStandardMaterial({ color, roughness });
}

function addMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  [x, y, z]: Position,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addBox(
  parent: THREE.Object3D,
  [width, height, depth]: Dimensions,
  radius: number,
  material: THREE.Material,
  position: Position,
) {
  const geometry = new RoundedBoxGeometry(width, height, depth, 3, radius);
  return addMesh(parent, geometry, material, position);
}

// Spins the outline of an egg around its own axis.
function createEggGeometry() {
  const outline = Array.from({ length: 33 }, (_, i) => {
    const angle = (i * Math.PI) / 32;
    const radius = 0.442 * Math.sin(angle) * (1 + 0.13 * Math.cos(angle));
    return new THREE.Vector2(radius, -0.62 * Math.cos(angle));
  });
  return new THREE.LatheGeometry(outline, 36);
}

function addTray(
  carton: THREE.Group,
  tray: Tray,
  shape: CartonShape,
  materials: CartonMaterials,
) {
  const { columns, rows, width, depth } = shape;
  const { pulp, darkPulp } = materials;
  addBox(carton, [width, 0.36, depth], 0.16, pulp, [0, -0.38, 0]);
  addBox(
    carton,
    [width + 0.05, 0.12, depth + 0.05],
    0.055,
    pulp,
    [0, -0.15, 0],
  );

  // Shared by every spot, so the graphics card stores each one only once.
  const eggGeometry = createEggGeometry();
  const cupGeometry = new THREE.CylinderGeometry(0.508, 0.384, 0.47, 36);
  const bottomGeometry = new THREE.CylinderGeometry(0.465, 0.45, 0.04, 32);
  const rimGeometry = new THREE.TorusGeometry(0.48, 0.052, 10, 36);
  const postGeometry = new THREE.CylinderGeometry(0.105, 0.27, 0.62, 12);
  const shellMaterials = shells.map(({ shell }) =>
    createMaterial(shell[1], 0.48),
  );

  tray.forEach((kind, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = (column - (columns - 1) / 2) * SPACING;
    const z = (row - (rows - 1) / 2) * SPACING;

    addMesh(carton, cupGeometry, darkPulp, [x, -0.6, z]);
    addMesh(carton, bottomGeometry, darkPulp, [x, -0.09, z]);
    const rim = addMesh(carton, rimGeometry, pulp, [x, -0.065, z]);
    rim.rotation.x = Math.PI / 2;

    if (kind !== null) {
      const egg = addMesh(carton, eggGeometry, shellMaterials[kind], [
        x,
        0.17,
        z,
      ]);
      egg.rotation.z = index % 2 ? 0.06 : -0.06;
    }

    // A post stands between every four eggs.
    if (column < columns - 1 && row < rows - 1)
      addMesh(carton, postGeometry, pulp, [
        x + SPACING / 2,
        0.17,
        z + SPACING / 2,
      ]);
  });
}

// The lid is its own group. Its origin is the hinge, so it can rotate open.
function addLid(
  carton: THREE.Group,
  labelTexture: THREE.Texture,
  { width, depth }: CartonShape,
  { pulp, cream }: CartonMaterials,
) {
  const lid = new THREE.Group();
  lid.position.set(0, -0.04, -depth / 2);
  carton.add(lid);
  const middle = depth / 2;

  // Top, four sides, bottom edge and inside
  addBox(lid, [width + 0.05, 0.19, depth + 0.05], 0.09, pulp, [
    0,
    0.97,
    middle,
  ]);
  for (const side of [1, -1]) {
    const sideX = side * (width / 2 - 0.052);
    const sideZ = middle + side * (depth / 2 - 0.05);
    addBox(lid, [0.147, 1, depth], 0.07, pulp, [sideX, 0.48, middle]);
    addBox(lid, [width, 0.98, 0.14], 0.067, pulp, [0, 0.48, sideZ]);
  }
  addBox(lid, [width + 0.09, 0.09, depth + 0.09], 0.04, pulp, [0, 0, middle]);
  addBox(lid, [width - 0.23, 0.1, depth - 0.23], 0.045, cream, [
    0,
    0.86,
    middle,
  ]);

  const label = addMesh(
    lid,
    new THREE.PlaneGeometry(width * 0.89, Math.min(depth * 0.88, width * 0.49)),
    new THREE.MeshBasicMaterial({ map: labelTexture }),
    [0, 1.071, middle],
  );
  label.rotation.x = -Math.PI / 2;

  const clasp = addBox(
    lid,
    [Math.min(width * 0.25, 1.2), 0.31, 0.12],
    0.055,
    createMaterial("#174430"),
    [0, 0.07, depth + 0.056],
  );
  addMesh(
    clasp,
    new THREE.SphereGeometry(0.072, 18, 12),
    createMaterial("#ffc441"),
    [0, 0, 0.05],
  );
  return lid;
}

export function createCarton(design: CartonDesign) {
  const columns = design.slots.length === 6 ? 3 : 6;
  const rows = design.slots.length / columns;
  const shape: CartonShape = {
    columns,
    rows,
    width: columns * SPACING + 0.26,
    depth: rows * SPACING + 0.26,
  };
  const { color } = wraps[design.wrap];
  const materials: CartonMaterials = {
    pulp: createMaterial(color),
    darkPulp: createMaterial(new THREE.Color(color).multiplyScalar(0.54)),
    cream: createMaterial("#fff4d3"),
  };
  const labelTexture = createLabelTexture(design);

  const carton = new THREE.Group();
  addTray(carton, design.slots, shape, materials);
  const lid = addLid(carton, labelTexture, shape, materials);
  return { carton, lid, labelTexture };
}
