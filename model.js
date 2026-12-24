import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { shells } from "./store";
import { wraps } from "./studio";
function print(design) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#fff4d3";
  g.fillRect(0, 0, 1024, 512);
  g.strokeStyle = "#967949";
  g.lineWidth = 4;
  g.setLineDash([12, 8]);
  g.strokeRect(20, 20, 984, 472);
  g.textAlign = "center";
  g.fillStyle = "#174430";
  g.font = "bold 46px Georgia";
  g.fillText("Yolkfolk", 512, 100);
  g.font = "bold 86px Georgia";
  g.fillText(design.label || "Farm fresh eggs", 512, 233, 922);
  g.font = "44px Arial";
  g.fillText(design.message || "Good mornings start here.", 512, 309, 910);
  g.font = "bold 31px Arial";
  g.fillText(design.slots.length + " HEN EGGS", 512, 425);
  g.fillStyle = "#ffc22d";
  g.beginPath();
  g.arc(915, 98, 61, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#174430";
  g.font = "74px Arial";
  g.fillText(["☀", "♥", "✿", "★"][design.sticker], 915, 123);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
export function build(host, design, fallback) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  host.append(canvas);
  canvas.tabIndex = 0;
  canvas.setAttribute(
    "aria-label",
    "Interactive carton. Rotate with arrow keys.",
  );
  canvas.onwebglcontextlost = fallback;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
  camera.position.set(0, 0, 22);
  const root = new T.Group();
  scene.add(root);
  const paper = wraps[design.wrap][1];
  const mat = (color, roughness = 0.9) =>
    new T.MeshStandardMaterial({ color, roughness });
  const pulp = mat(paper),
    dark = mat(new T.Color(paper).multiplyScalar(0.54)),
    cream = mat("#fff4d3");
  function mesh(parent, geo, m, x, y, z) {
    const part = new T.Mesh(geo, m);
    part.position.set(x, y, z);
    part.castShadow = true;
    part.receiveShadow = true;
    parent.add(part);
    return part;
  }
  const box = (parent, w, h, d, r, m, x, y, z) =>
    mesh(parent, new RoundedBoxGeometry(w, h, d, 3, r), m, x, y, z);
  const cols = design.slots.length === 6 ? 3 : 6,
    rows = design.slots.length / cols;
  const w = cols * 1.08 + 0.26,
    d = rows * 1.08 + 0.26;
  box(root, w, 0.36, d, 0.16, pulp, 0, -0.38, 0);
  box(root, w + 0.05, 0.12, d + 0.05, 0.055, pulp, 0, -0.15, 0);
  const shape = Array.from({ length: 33 }, (_, i) => {
    const t = (i * Math.PI) / 32;
    return new T.Vector2(
      0.442 * Math.sin(t) * (1 + 0.13 * Math.cos(t)),
      -0.62 * Math.cos(t),
    );
  });
  const egg = new T.LatheGeometry(shape, 36);
  const paints = shells.map((s) => mat(s.shell[1], 0.48));
  const cup = new T.CylinderGeometry(0.508, 0.384, 0.47, 36);
  const rim = new T.TorusGeometry(0.48, 0.052, 10, 36);
  design.slots.forEach((kind, i) => {
    const x = ((i % cols) - (cols - 1) / 2) * 1.08,
      z = (Math.floor(i / cols) - (rows - 1) / 2) * 1.08;
    mesh(root, cup, dark, x, -0.6, z);
    mesh(
      root,
      new T.CylinderGeometry(0.465, 0.45, 0.04, 32),
      dark,
      x,
      -0.09,
      z,
    );
    mesh(root, rim, pulp, x, -0.065, z).rotation.x = Math.PI / 2;
    if (kind !== null)
      mesh(root, egg, paints[kind], x, 0.17, z).rotation.z =
        i % 2 ? 0.06 : -0.06;
    if (i % cols !== cols - 1 && i < cols * (rows - 1))
      mesh(
        root,
        new T.CylinderGeometry(0.105, 0.27, 0.62, 12),
        pulp,
        x + 0.54,
        0.17,
        z + 0.54,
      );
  });
  const lid = new T.Group();
  root.add(lid);
  lid.position.set(0, -0.04, -d / 2);
  box(lid, w + 0.05, 0.19, d + 0.05, 0.09, pulp, 0, 0.97, d / 2);
  for (const sign of [1, -1]) {
    box(lid, 0.147, 1, d, 0.07, pulp, sign * (w / 2 - 0.052), 0.48, d / 2);
    box(
      lid,
      w,
      0.98,
      0.14,
      0.067,
      pulp,
      0,
      0.48,
      d / 2 + sign * (d / 2 - 0.05),
    );
  }
  box(lid, w + 0.09, 0.09, d + 0.09, 0.04, pulp, 0, 0, d / 2);
  box(lid, w - 0.23, 0.1, d - 0.23, 0.045, cream, 0, 0.86, d / 2);
  const label = print(design);
  const face = mesh(
    lid,
    new T.PlaneGeometry(w * 0.89, Math.min(d * 0.88, w * 0.49)),
    new T.MeshBasicMaterial({ map: label }),
    0,
    1.071,
    d / 2,
  );
  face.rotation.x = -Math.PI / 2;
  const tab = box(
    lid,
    Math.min(w * 0.25, 1.2),
    0.31,
    0.12,
    0.055,
    mat("#174430"),
    0,
    0.07,
    d + 0.056,
  );
  mesh(tab, new T.SphereGeometry(0.072, 18, 12), mat("#ffc441"), 0, 0, 0.05);
  scene.add(new T.HemisphereLight(0xfff7e5, 0xecdacb, 1.95));
  const sun = new T.DirectionalLight(0xfff6e7, 2.1);
  sun.position.set(-5, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.024;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun);
  let yaw = -0.36,
    pitch = 0.77,
    angle = -1.86,
    target = angle,
    frame = 0;
  function draw() {
    root.rotation.set(pitch, yaw, 0, "XYZ");
    lid.rotation.x = angle;
    const bounds = new T.Box3().setFromObject(root, true);
    const mid = bounds.getCenter(new T.Vector3()),
      extent = bounds.getSize(new T.Vector3());
    const aspect = host.clientWidth / Math.max(1, host.clientHeight);
    const height = Math.max(extent.y, extent.x / aspect) * 0.58;
    Object.assign(camera, {
      left: mid.x - height * aspect,
      right: mid.x + height * aspect,
      top: mid.y + height,
      bottom: mid.y - height,
    });
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function resize() {
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    draw();
  }
  function turn(x, y) {
    yaw += x;
    pitch = Math.min(1.52, Math.max(-0.6, pitch + y));
    draw();
  }
  let last;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    last = [e.clientX, e.clientY];
  };
  canvas.onpointermove = (e) => {
    if (last) {
      turn((e.clientX - last[0]) * 0.012, (e.clientY - last[1]) * 0.012);
      last = [e.clientX, e.clientY];
    }
  };
  canvas.onlostpointercapture = () => {
    last = null;
  };
  canvas.onkeydown = (e) => {
    const delta = {
      ArrowLeft: [-0.25, 0],
      ArrowRight: [0.25, 0],
      ArrowUp: [0, 0.2],
      ArrowDown: [0, -0.2],
    }[e.key];
    if (delta) {
      e.preventDefault();
      turn(...delta);
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();
  function animate() {
    angle += (target - angle) * 0.16;
    if (Math.abs(angle - target) < 0.01) angle = target;
    draw();
    if (angle !== target) frame = requestAnimationFrame(animate);
  }
  return {
    turn,
    reset() {
      yaw = -0.36;
      pitch = 0.77;
      draw();
    },
    lid(open) {
      cancelAnimationFrame(frame);
      target = open ? -1.86 : 0;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        angle = target;
      animate();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.onwebglcontextlost = null;
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      label.dispose();
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
