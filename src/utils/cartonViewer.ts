import * as THREE from "three";
import type { CartonDesign } from "../types";
import { createCarton } from "./cartonModel";
import { prefersReducedMotion } from "./motion";

// Angles are in radians.
const START_YAW = -0.36; // left and right
const START_PITCH = 0.77; // up and down
const MIN_PITCH = -0.6;
const MAX_PITCH = 1.52;
const LID_OPEN = -1.86;
const LID_CLOSED = 0;
const DRAG_SPEED = 0.012;

type Turn = [yaw: number, pitch: number];

export interface CartonViewer {
  turn: (yawChange: number, pitchChange: number) => void;
  reset: () => void;
  setLidOpen: (isOpen: boolean) => void;
  dispose: () => void;
}

const arrowKeyTurns: Partial<Record<string, Turn>> = {
  ArrowLeft: [-0.25, 0],
  ArrowRight: [0.25, 0],
  ArrowUp: [0, 0.2],
  ArrowDown: [0, -0.2],
};

function createRenderer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute(
    "aria-label",
    "Interactive carton. Rotate with arrow keys.",
  );
  return renderer;
}

function addLights(scene: THREE.Scene) {
  scene.add(new THREE.HemisphereLight(0xfff7e5, 0xecdacb, 1.95));
  const sun = new THREE.DirectionalLight(0xfff6e7, 2.1);
  sun.position.set(-5, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.024;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun);
  return sun;
}

// Sets the camera so the whole carton is visible from every angle.
function fitCamera(
  camera: THREE.OrthographicCamera,
  object: THREE.Object3D,
  aspect: number,
) {
  const bounds = new THREE.Box3().setFromObject(object, true);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const halfHeight = Math.max(size.y, size.x / aspect) * 0.58;
  Object.assign(camera, {
    left: center.x - halfHeight * aspect,
    right: center.x + halfHeight * aspect,
    top: center.y + halfHeight,
    bottom: center.y - halfHeight,
  });
  camera.updateProjectionMatrix();
}

// Rotates with a mouse, finger or the arrow keys.
function addRotateControls(
  canvas: HTMLCanvasElement,
  turn: CartonViewer["turn"],
) {
  let lastPoint: { x: number; y: number } | null = null;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    lastPoint = { x: e.clientX, y: e.clientY };
  };
  canvas.onpointermove = (e) => {
    if (!lastPoint) return;
    turn(
      (e.clientX - lastPoint.x) * DRAG_SPEED,
      (e.clientY - lastPoint.y) * DRAG_SPEED,
    );
    lastPoint = { x: e.clientX, y: e.clientY };
  };
  canvas.onlostpointercapture = () => {
    lastPoint = null;
  };
  canvas.onkeydown = (e) => {
    const change = arrowKeyTurns[e.key];
    if (!change) return;
    e.preventDefault();
    turn(...change);
  };
}

// Shows a 3D carton inside `container`. It draws only when something changes.
// `onFail` is called when the browser loses the 3D canvas. Call `dispose` to
// free the graphics memory.
export function createCartonViewer(
  container: HTMLElement,
  design: CartonDesign,
  onFail: () => void,
): CartonViewer {
  const renderer = createRenderer();
  const canvas = renderer.domElement;
  canvas.addEventListener("webglcontextlost", onFail);
  container.append(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
  camera.position.set(0, 0, 22);
  const { carton, lid, labelTexture } = createCarton(design);
  scene.add(carton);
  const sun = addLights(scene);

  let yaw = START_YAW;
  let pitch = START_PITCH;
  let lidAngle = LID_OPEN;
  let lidTarget = LID_OPEN;
  let frameId = 0;

  function draw() {
    carton.rotation.set(pitch, yaw, 0, "XYZ");
    lid.rotation.x = lidAngle;
    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    fitCamera(camera, carton, aspect);
    renderer.render(scene, camera);
  }
  function turn(yawChange: number, pitchChange: number) {
    yaw += yawChange;
    pitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, pitch + pitchChange));
    draw();
  }
  function reset() {
    yaw = START_YAW;
    pitch = START_PITCH;
    draw();
  }
  // Each frame moves the lid 16% of the way that is left.
  function animateLid() {
    lidAngle += (lidTarget - lidAngle) * 0.16;
    if (Math.abs(lidAngle - lidTarget) < 0.01) lidAngle = lidTarget;
    draw();
    if (lidAngle !== lidTarget) frameId = requestAnimationFrame(animateLid);
  }
  function setLidOpen(isOpen: boolean) {
    cancelAnimationFrame(frameId);
    lidTarget = isOpen ? LID_OPEN : LID_CLOSED;
    if (prefersReducedMotion()) lidAngle = lidTarget;
    animateLid();
  }

  addRotateControls(canvas, turn);
  function resize() {
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    draw();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  function dispose() {
    cancelAnimationFrame(frameId);
    resizeObserver.disconnect();
    canvas.removeEventListener("webglcontextlost", onFail);
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.geometry.dispose();
      object.material.dispose();
    });
    labelTexture.dispose();
    sun.shadow.dispose();
    renderer.dispose();
    canvas.remove();
  }

  return { turn, reset, setLidOpen, dispose };
}
