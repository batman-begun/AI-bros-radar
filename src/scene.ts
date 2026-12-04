import * as T from "three";
import { surface } from "./surfaces";
import { buildImp } from "./creature";
import { cinematic } from "./cinematic";
import { physicalState, normalized } from "./timeline";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createGlyphField } from "./matrix/glyphField";
import { Morph, SHAPES, type Shape } from "./matrix/motion";

const seed = 640;
function rng(s: number) {
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const noise = (x: number, y: number, z: number) =>
  Math.sin(x * 16.7 + y * 9.3 + z * 5.1) *
  Math.sin(y * 21.3 - z * 14.1 + x * 7.1);
export function mountScene(host: HTMLElement) {
  const rand = rng(seed);
  const world = new T.Scene();
  world.background = new T.Color("#111a20");
  world.fog = new T.FogExp2("#111a20", 0.024);
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.toneMapping = T.AgXToneMapping;
  renderer.toneMappingExposure = 1.12;
  host.prepend(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");
  const camera = new T.PerspectiveCamera(33, 1, 0.1, 70);
  const root = new T.Group();
  world.add(root);
  const ivory = surface("#bab6a4", "ceramic"),
    terra = surface("#514337", "stone"),
    rim = surface("#594d3c", "steel"),
    copper = surface("#a56843", "copper"),
    copperLight = surface("#bfa078", "copper"),
    green = surface("#434e4d", "steel"),
    dark = surface("#202b2d", "steel"),
    horn = surface("#968e74", "horn"),
    brown = surface("#514036", "wood"),
    deck = surface("#535651", "stone");
  const yellow = new T.MeshPhysicalMaterial({
    color: "#f6cf76",
    emissive: "#ffc04b",
    emissiveIntensity: 3.2,
    roughness: 0.23,
  });
  function clay(
    g: T.BufferGeometry,
    material: T.Material,
    parent: T.Object3D = root,
    amount = 0.012,
  ) {
    if (g.type === "ExtrudeGeometry") amount = 0; // Keep broad ceramic faces planar; sculpt the contour and bump, not triangulation.
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const n = amount * noise(x, y, z);
      p.setXYZ(i, x + n, y + n * 0.65, z + n * 0.8);
    }
    const colors = [];
    for (let i = 0; i < p.count; i++) {
      const n =
        0.95 +
        0.035 * noise(p.getX(i) * 0.18, p.getY(i) * 0.18, p.getZ(i) * 0.18);
      colors.push(n, n * 0.994, n * 0.98);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    const m = new T.Mesh(g, material);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function box(
    w: number,
    h: number,
    d: number,
    r: number,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    parent: T.Object3D = root,
  ) {
    const o = clay(new RoundedBoxGeometry(w, h, d, 4, r), m, parent, 0.003);
    o.position.set(x, y, z);
    return o;
  }
  function ball(
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    m: T.Material,
    parent: T.Object3D = root,
  ) {
    const o = clay(new T.SphereGeometry(1, 36, 24), m, parent, 0.009);
    o.scale.set(sx, sy, sz);
    o.position.set(x, y, z);
    return o;
  }
  function tube(
    points: T.Vector3[],
    radius: number,
    m: T.Material,
    parent: T.Object3D = root,
  ) {
    return clay(
      new T.TubeGeometry(
        new T.CatmullRomCurve3(points),
        Math.min(1800, Math.max(24, points.length * 6)),
        radius,
        9,
        false,
      ),
      m,
      parent,
      0.002,
    );
  }
  function line(
    pts: number[][],
    r: number,
    m: T.Material,
    p: T.Object3D = root,
  ) {
    return tube(
      pts.map((v) => new T.Vector3(...(v as [number, number, number]))),
      r,
      m,
      p,
    );
  }
  function bolt(
    x: number,
    y: number,
    z: number,
    parent: T.Object3D = root,
    axis: "x" | "z" = "z",
    size = 0.042,
  ) {
    const head = clay(
      new T.CylinderGeometry(size, size, 0.026, 6),
      copperLight,
      parent,
      0,
    );
    head.position.set(x, y, z);
    head.rotation[axis === "x" ? "z" : "x"] = Math.PI / 2;
    const slot = box(
      axis === "x" ? 0.006 : size * 1.1,
      size * 0.16,
      axis === "x" ? size * 1.1 : 0.006,
      0.002,
      dark,
      x + (axis === "x" ? 0.016 : 0),
      y,
      z + (axis === "z" ? 0.016 : 0),
      parent,
    );
    return head;
  }
  // Fired mineral slab on a machined chassis: square mass, fine bevels, replaceable deck panels.
  box(7.05, 0.48, 4.7, 0.045, terra, 0, 0.32, 0);
  box(7.12, 0.075, 4.74, 0.018, dark, 0, 0.59, 0);
  box(6.98, 0.21, 4.6, 0.035, deck, 0, 0.67, 0);
  for (const z of [-2.16, 2.16])
    box(6.7, 0.025, 0.035, 0.007, copperLight, 0, 0.784, z);
  for (const x of [-3.26, 3.26])
    box(0.035, 0.025, 4.32, 0.007, copperLight, x, 0.784, 0);
  for (let i = 0; i < 14; i++) {
    const x = -2.9 + i * 0.445;
    box(0.16, 0.12, 0.012, 0.004, dark, x, 0.33, 2.358);
    if (i % 3 === 0) bolt(x, 0.49, 2.36);
  }
  for (const x of [-3.25, 3.25])
    for (const z of [-2.05, 2.05]) {
      const b = clay(
        new T.CylinderGeometry(0.057, 0.057, 0.018, 8),
        copperLight,
      );
      b.position.set(x, 0.793, z);
    }
  for (let i = 0; i < 5; i++)
    box(1.25, 0.005, 0.013, 0.002, dark, -1.85 + i * 0.9, 0.78, 1.88);
  const floor = new T.Mesh(
    new T.PlaneGeometry(200, 200),
    new T.MeshStandardMaterial({
      color: "#080e13",
      roughness: 0.76,
      metalness: 0.12,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.035;
  floor.receiveShadow = true;
  world.add(floor);
  // A cutaway arch, extruded rather than constructed from disconnected primitives.
  const shell = new T.Shape();
  shell.moveTo(-3.05, 0.76);
  shell.lineTo(-3.05, 2.65);
  shell.bezierCurveTo(-3.05, 3.9, -1.8, 4.13, -0.55, 3.63);
  shell.lineTo(1.35, 2.98);
  shell.lineTo(1.23, 2.62);
  shell.lineTo(-0.65, 3.25);
  shell.bezierCurveTo(-1.7, 3.62, -2.61, 3.47, -2.61, 2.55);
  shell.lineTo(-2.61, 0.76);
  shell.closePath();
  const shellMesh = clay(
    new T.ExtrudeGeometry(shell, {
      depth: 0.74,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.025,
      curveSegments: 48,
    }),
    ivory,
  );
  shellMesh.position.z = -1.72;
  // Structural tie rods, ceramic seams and an exposed service cable behind the coil.
  for (const y of [1.03, 2.63]) {
    box(1.9, 0.065, 0.08, 0.01, dark, -1.6, y, -1.25);
    for (const x of [-2.3, -0.8]) bolt(x, y, -1.185);
  }
  line(
    [
      [-2.86, 1, -0.94],
      [-2.86, 2.55, -0.94],
      [-2.45, 3.25, -0.94],
      [-1.5, 3.51, -0.94],
      [-0.3, 3.2, -0.94],
    ],
    0.016,
    dark,
  );
  box(3.4, 0.16, 0.58, 0.02, green, -1, 0.82, -0.58);
  // Copper is one continuous wound helix, with individual clay seams and end terminals.
  const winding: T.Vector3[] = [];
  for (let i = 0; i <= 1000; i++) {
    const u = i / 1000,
      a = u * Math.PI * 2 * 14;
    winding.push(
      new T.Vector3(
        -2.25 + u * 1.45,
        1.85 + Math.sin(a) * 0.86,
        -0.39 + Math.cos(a) * 0.86,
      ),
    );
  }
  tube(winding, 0.043, copper);
  for (const x of [-2.35, -0.73]) {
    const ring = clay(new T.TorusGeometry(0.94, 0.035, 10, 100), copperLight);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(x, 1.85, -0.39);
    box(0.2, 0.33, 0.5, 0.015, dark, x, 0.98, -0.39);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      bolt(
        x + 0.025,
        1.85 + Math.sin(a) * 0.94,
        -0.39 + Math.cos(a) * 0.94,
        root,
        "x",
        0.035,
      );
    }
  }
  line(
    [
      [-2.25, 1.84, 0.47],
      [-2.48, 1.46, 0.76],
      [-2.4, 0.9, 0.96],
      [-1.9, 0.85, 1.1],
    ],
    0.053,
    copperLight,
  );
  box(0.45, 0.16, 0.35, 0.04, dark, -1.87, 0.86, 1.1);
  ball(-1.87, 0.97, 1.1, 0.06, 0.05, 0.06, copperLight);
  // Each detector is a single rounded slotted extrusion with a material-lined aperture.
  const panels: T.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const pivot = new T.Group();
    pivot.position.set(-0.6 + i * 0.88, 0.84, 0.1 + i * 0.13);
    root.add(pivot);
    panels.push(pivot);
    const shape = new T.Shape();
    shape.moveTo(-0.75, 0);
    shape.lineTo(0.75, 0);
    shape.quadraticCurveTo(0.91, 0, 0.91, 0.18);
    shape.lineTo(0.91, 1.95);
    shape.quadraticCurveTo(0.91, 2.14, 0.7, 2.14);
    shape.lineTo(-0.7, 2.14);
    shape.quadraticCurveTo(-0.91, 2.14, -0.91, 1.94);
    shape.lineTo(-0.91, 0.18);
    shape.quadraticCurveTo(-0.91, 0, -0.75, 0);
    for (let j = 0; j < 4; j++) {
      const h = new T.Path();
      const xx = -0.58 + j * 0.385;
      h.moveTo(xx, 0.43);
      h.lineTo(xx, 1.67);
      h.quadraticCurveTo(xx + 0.08, 1.83, xx + 0.16, 1.67);
      h.lineTo(xx + 0.16, 0.43);
      h.quadraticCurveTo(xx + 0.08, 0.3, xx, 0.43);
      shape.holes.push(h);
    }
    const plate = clay(
      new T.ExtrudeGeometry(shape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.018,
        bevelThickness: 0.018,
        steps: 1,
      }),
      ivory,
      pivot,
    );
    plate.rotation.y = Math.PI / 2;
    plate.position.z = 0.08;
    const surround = clay(plate.geometry.clone(), green, pivot, 0);
    surround.rotation.copy(plate.rotation);
    surround.position.copy(plate.position);
    surround.position.x = -0.075;
    surround.scale.set(1.045, 1.025, 1.045);
    for (const y of [0.15, 1.98])
      for (const z of [-0.73, 0.78]) bolt(0.19, y, z, pivot, "x");
    for (const z of [-0.83, 0.88])
      box(0.025, 1.6, 0.018, 0.005, copperLight, 0.2, 1.07, z, pivot);

    box(0.54, 0.13, 2.02, 0.015, dark, 0, 0.03, 0, pivot);
    for (const z of [-0.71, 0.71]) {
      ball(0.17, 0.17, z, 0.05, 0.05, 0.05, copperLight, pivot);
      line(
        [
          [0.17, 0.12, z],
          [0.17, 0.22, z],
        ],
        0.009,
        dark,
        pivot,
      );
    }
    for (let j = 0; j < 6; j++)
      line(
        [
          [0.223, 1.85 + j * 0.028, -0.57],
          [0.227, 1.85 + j * 0.028, -0.23],
        ],
        0.006,
        horn,
        pivot,
      );
  }
  // Scattered folded ceramic shards, tiny fasteners and scoring marks on the work surface.
  for (let i = 0; i < 6; i++) {
    const x = -2.5 + i * 0.32;
    const o = box(
      0.27,
      0.08,
      0.18,
      0.04,
      i % 2 ? green : rim,
      x,
      0.8,
      1.7 + (rand() - 0.5) * 0.2,
    );
    o.rotation.y = rand();
  }
  for (let i = 0; i < 12; i++)
    ball(
      -3 + rand() * 5.6,
      0.77,
      -1.7 + rand() * 3.3,
      0.023,
      0.018,
      0.023,
      copperLight,
    );
  const imp = buildImp();
  imp.position.set(2.34, 0.79, 0.92);
  imp.rotation.y = -0.34;
  root.add(imp);
  const stool = new T.Group();
  stool.position.set(2.65, 0.8, -0.73);
  root.add(stool);
  for (const [x, z] of [
    [-0.22, -0.2],
    [0.22, -0.2],
    [-0.22, 0.2],
    [0.22, 0.2],
  ])
    line(
      [
        [x * 1.3, 0, z * 1.3],
        [x, 0.54, z],
      ],
      0.027,
      dark,
      stool,
    );
  const seat = clay(
    new T.CylinderGeometry(0.4, 0.38, 0.085, 48, 3),
    brown,
    stool,
  );
  seat.position.y = 0.57;
  for (let i = 0; i < 4; i++)
    line(
      [
        [-0.28, 0.614, -0.19 + i * 0.12],
        [0, 0.62, -0.2 + i * 0.12],
        [0.28, 0.613, -0.19 + i * 0.12],
      ],
      0.0025,
      dark,
      stool,
    );
  const dent = ball(1.9, 0.759, 0.6, 0.25, 0.009, 0.2, terra);
  // Five nested impressions read as a thumbprint when pinched close, not random speckle.
  for (let j = 0; j < 6; j++) {
    const pts = [];
    for (let k = 0; k <= 28; k++) {
      const a = 0.2 + (k / 28) * Math.PI * 1.45;
      pts.push([
        2.4 + Math.cos(a) * (0.09 + j * 0.012),
        0.763,
        -1.65 + Math.sin(a) * (0.14 + j * 0.014),
      ]);
    }
    line(pts, 0.0025, rim);
  }
  // One analytic trail, not a simulation: scrubbing backwards always retraces it.
  const trailCurve = new T.CatmullRomCurve3([
    new T.Vector3(-2.7, 2.7, 0.56),
    new T.Vector3(-1.1, 2.1, 0.72),
    new T.Vector3(0.5, 1.7, 0.83),
    new T.Vector3(2.8, 1.42, 1.13),
  ]);
  const trail = clay(
    new T.TubeGeometry(trailCurve, 80, 0.009, 8, false),
    yellow,
  );
  const beads: T.Mesh[] = [];
  for (let i = 0; i < 22; i++) {
    const p = trailCurve.getPoint(i / 22);
    beads.push(ball(p.x, p.y, p.z, 0.014, 0.014, 0.014, yellow));
  }
  const particle = ball(0, 0, 0, 0.055, 0.055, 0.055, yellow);
  const particleLight = new T.PointLight("#ffc569", 0.6, 1.9, 2);
  root.add(particleLight);
  // A glass instrument window contains the stable seeded binary field.
  const glyphCanvas = document.createElement("canvas");
  glyphCanvas.width = 360;
  glyphCanvas.height = 480;
  const gx = glyphCanvas.getContext("2d")!;
  const glyphTexture = new T.CanvasTexture(glyphCanvas);
  const glyphs = createGlyphField(29, 37, seed);
  const morph = new Morph();
  const glass = clay(
    new T.PlaneGeometry(0.9, 1.14),
    new T.MeshBasicMaterial({
      map: glyphTexture,
      transparent: true,
      depthWrite: false,
    }),
  );
  glass.position.set(-2.57, 2.45, 0.75);
  glass.rotation.y = 0.25;
  box(1.04, 1.28, 0.065, 0.025, dark, -2.59, 2.45, 0.67);
  const lighting = cinematic(renderer, world, camera);
  let timeline = 0.34,
    azimuth = 0.48,
    elevation = 0.39,
    zoom = 1,
    visible = true,
    disposed = false;
  let width = 390,
    height = 500,
    frames: number[] = [],
    last = 0,
    slow = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    renderer.setSize(width, height);
    lighting.resize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  function setTimeline(t: number) {
    timeline = normalized(t);
    host.dispatchEvent(new CustomEvent("timeline", { detail: timeline }));
  }
  function drawGlyphs(ms: number) {
    const w = morph.at(ms);
    gx.clearRect(0, 0, 360, 480);
    gx.font = "bold 12px monospace";
    const phase = reduced.matches ? 0 : ms * 0.0007;
    for (const g of glyphs) {
      const x = (g.x - 0.5) * 2,
        y = (g.y - 0.5) * 2;
      const breath = 1 + Math.sin(phase) * 0.025;
      const woman = Math.max(
        Math.exp(-((x / 0.26) ** 2 + ((y + 0.49) / 0.22) ** 2) * 3),
        Math.exp(
          -((x / (0.29 + 0.1 * (y + 0.1))) ** 2 + ((y + 0.01) / 0.53) ** 2) * 2,
        ),
        Math.exp(-((x / 0.42) ** 2 + ((y - 0.54) / 0.25) ** 2) * 2),
      );
      const ocean = Math.exp(
        -(((y - Math.sin(x * 5 + phase) * 0.16) / 0.3) ** 2),
      );
      const brain =
        Math.exp(-((x / 0.65) ** 2 + ((y + 0.08) / 0.6) ** 2) * 1.8) *
        (0.5 + 0.5 * Math.sin(x * 17 + y * 11 + phase));
      const a = (woman * w[0] + ocean * w[1] + brain * w[2]) * breath;
      if (a > 0.08) {
        gx.fillStyle = `rgba(255,241,173,${Math.min(1, a * (0.7 + g.tone * 0.5))})`;
        gx.fillText(String(g.bit), g.x * 360, g.y * 480);
      }
    }
    glyphTexture.needsUpdate = true;
  }
  function render(ms: number) {
    if (disposed) return;
    requestAnimationFrame(render);
    if (!visible || document.hidden) return;
    if (last) {
      frames.push(ms - last);
      if (frames.length > 180) frames.shift();
    }
    last = ms;
    // Frame cost adapts resolution, never geometry or seeded glyph identity.
    if (frames.length > 90 && ++slow % 120 === 0) {
      const avg = frames.reduce((a, b) => a + b, 0) / frames.length;
      if (avg > 32 && renderer.getPixelRatio() > 1) {
        renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.2));
        lighting.resize(width, height);
      }
    }
    const state = physicalState(timeline),
      f = state.fold;
    panels.forEach((p, i) => {
      p.rotation.z = state.plates[i];
      p.position.y = 0.84 - f * 0.05;
    });
    stool.rotation.z = state.stool;
    imp.rotation.z = state.imp;
    imp.position.y = 0.79 + Math.sin(timeline * Math.PI) * 0.025;
    dent.scale.y = state.dent;
    particle.position.copy(trailCurve.getPoint(timeline));
    particleLight.position.copy(particle.position);
    beads.forEach((b, i) =>
      b.scale.setScalar(i / 22 <= timeline ? 0.014 : 0.0065),
    );
    trail.scale.y = 1;
    const target = new T.Vector3(0, 1.68, 0);
    const distance = (width < 600 ? 18.4 : 13.4) * zoom;
    camera.position.set(
      Math.sin(azimuth + f * 0.12) * Math.cos(elevation) * distance,
      target.y + Math.sin(elevation) * distance,
      Math.cos(azimuth + f * 0.12) * Math.cos(elevation) * distance,
    );
    camera.lookAt(target);
    drawGlyphs(ms);
    renderer.info.autoReset = false;
    renderer.info.reset();
    lighting.render(timeline);
  }
  requestAnimationFrame(render);
  const io = new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
    if (!visible) last = 0;
  });
  io.observe(host);
  renderer.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    host.classList.add("scene-lost");
    host.dispatchEvent(new CustomEvent("scene-lost"));
  });
  renderer.domElement.addEventListener("webglcontextrestored", () => {
    host.classList.remove("scene-lost");
    lighting.invalidate();
  });
  function nearestTrail(x: number, y: number) {
    let best = Infinity,
      t = 0;
    for (let i = 0; i <= 100; i++) {
      const p = trailCurve.getPoint(i / 100).project(camera);
      const d = Math.hypot(
        ((p.x + 1) * width) / 2 - x,
        ((-p.y + 1) * height) / 2 - y,
      );
      if (d < best) {
        best = d;
        t = i / 100;
      }
    }
    return { distance: best, t };
  }
  const geometryBudget = { meshes: 0, triangles: 0 };
  root.traverse((o) => {
    if (o instanceof T.Mesh) {
      geometryBudget.meshes++;
      geometryBudget.triangles +=
        Math.min(
          o.geometry.drawRange.count,
          o.geometry.index?.count ?? o.geometry.attributes.position.count,
        ) / 3;
    }
  });
  return {
    setTimeline,
    nearestTrail,
    projectTrail(t: number) {
      const p = trailCurve.getPoint(normalized(t)).project(camera);
      return { x: ((p.x + 1) * width) / 2, y: ((1 - p.y) * height) / 2 };
    },
    get timeline() {
      return timeline;
    },
    orbit(dx: number, dy: number) {
      azimuth += dx * 0.006;
      elevation = T.MathUtils.clamp(elevation + dy * 0.004, 0.2, 1.08);
    },
    zoom(f: number) {
      zoom = T.MathUtils.clamp(zoom * f, 0.72, 1.65);
    },
    view(shape: Shape) {
      morph.set(shape, performance.now());
      if (reduced.matches) morph.settle();
    },
    reset() {
      azimuth = 0.48;
      elevation = 0.39;
      zoom = 1;
      setTimeline(0.34);
      morph.set("woman", performance.now());
    },
    diagnostics() {
      return {
        seed,
        viewport: [width, height],
        pixelRatio: renderer.getPixelRatio(),
        frames: frames.length,
        meanMs: frames.reduce((a, b) => a + b, 0) / Math.max(1, frames.length),
        timeline,
        camera: [azimuth, elevation, zoom],
        state: physicalState(timeline),
        weights: morph.at(performance.now()),
        shapes: SHAPES,
        geometryBudget,
        renderer: { ...renderer.info.render },
      };
    },
    dispose() {
      disposed = true;
      ro.disconnect();
      io.disconnect();
      const materials = new Set<T.Material>(),
        textures = new Set<T.Texture>();
      world.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          for (const m of Array.isArray(o.material) ? o.material : [o.material])
            materials.add(m);
        }
      });
      for (const m of materials) {
        for (const value of Object.values(m))
          if (value instanceof T.Texture) textures.add(value);
        m.dispose();
      }
      textures.forEach((t) => t.dispose());
      lighting.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
