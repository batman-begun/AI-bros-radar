import * as T from "three";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";
import { surface, clearSurfaceFieldCache } from "./surfaces";
import {
  block,
  stone,
  tube,
  mesh,
  random,
  fbm,
  noise,
  hash,
  stratum,
  batchStatic,
  paving,
} from "./sculpt";
import { type physicalState } from "./timeline";

/** A small inhabited observatory: relief and fractures are geometry, never painted scene media. */
export function buildDiorama(root: T.Group) {
  const rand = random(),
    ivory = surface("#f1d5a4", "ceramic"),
    edge = surface("#b97942", "earth"),
    limestone = surface("#dfb880", "stone"),
    terracotta = surface("#d58950", "earth"),
    redEarth = surface("#b66335", "earth"),
    sand = surface("#f0cb98", "earth"),
    copper = surface("#d7a36d", "copper"),
    patina = surface("#4c7158", "rock"),
    rock = surface("#f4ddaa", "rock"),
    dark = new T.MeshStandardMaterial({ color: "#47392b", roughness: 1 }),
    gold = new T.MeshStandardMaterial({
      color: "#947047",
      roughness: 0.58,
      metalness: 0.4,
    });
  const materials = {
    ivory,
    edge,
    limestone,
    terracotta,
    redEarth,
    sand,
    copper,
    patina,
    rock,
    dark,
    gold,
  };
  clearSurfaceFieldCache();
  // Uneven mineral strata: a rounded chunk of earth, rather than a manufactured tray.
  stratum(0.1, 0.32, 3.49, 2.65, redEarth, root, 0);
  stratum(0.32, 0.53, 3.53, 2.68, terracotta, root, 1);
  stratum(0.53, 0.75, 3.55, 2.7, sand, root, 2);
  stratum(0.75, 0.92, 3.58, 2.72, ivory, root, 3);
  stratum(0.86, 0.92, 3.58, 2.72, limestone, root, 4, true);
  const groundY = (x: number, z: number) =>
    0.92 +
    (noise(x * 0.65 + 3, z * 0.65 + 4) - 0.5) * 0.15 +
    (noise(x * 2 + 0.32, z * 2) - 0.5) * 0.025;
  // Mineral inclusions and broken aggregate emerge at the stratified front face.
  for (let i = 0; i < 145; i++) {
    const x = -3.25 + rand() * 6.5,
      y = 0.19 + rand() * 0.58,
      z =
        2.69 * Math.pow(1 - Math.pow(Math.abs(x) / 3.55, 3.636), 0.275) +
        Math.sin(x) * 0.015;
    if (Math.abs(x - 0.6) < 0.58) continue;
    stone(
      x,
      y,
      z,
      0.012 + rand() * 0.026,
      0.009 + rand() * 0.019,
      0.014 + rand() * 0.014,
      i % 4 ? edge : ivory,
      root,
      0.2,
    );
  }
  // A peeled lip exposes pebbles beneath; the same analytic fold will lift it further.
  const foldLip = new T.Group();
  foldLip.position.set(0.68, 0.59, 2.53);
  root.add(foldLip);
  const curlPos: number[] = [],
    curlUv: number[] = [],
    curlIndex: number[] = [];
  foldLip.position.z = 2.4;
  const rows = 29,
    cols = 33,
    layerSize = rows * cols;
  for (let side = 0; side < 2; side++)
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const u = i / (cols - 1),
          v = j / (rows - 1),
          arch = Math.sin(u * Math.PI) ** 1.4;
        curlPos.push(
          (u - 0.5) * 1.4,
          0.33 +
            arch * Math.sin((v * Math.PI) / 2) * 0.21 -
            v * 0.05 -
            side * 0.055,
          v * 0.53,
        );
        curlUv.push(u, v);
        if (i < cols - 1 && j < rows - 1) {
          const n = side * layerSize + j * cols + i;
          if (!side)
            curlIndex.push(n, n + cols, n + 1, n + 1, n + cols, n + cols + 1);
          else
            curlIndex.push(n, n + 1, n + cols, n + 1, n + cols + 1, n + cols);
        }
      }
  const border: number[] = [];
  for (let i = 0; i < cols; i++) border.push(i);
  for (let j = 1; j < rows; j++) border.push(j * cols + cols - 1);
  for (let i = cols - 2; i >= 0; i--) border.push((rows - 1) * cols + i);
  for (let j = rows - 2; j > 0; j--) border.push(j * cols);
  for (let i = 0; i < border.length; i++) {
    const a = border[i],
      b = border[(i + 1) % border.length];
    curlIndex.push(a, b, a + layerSize, b, b + layerSize, a + layerSize);
  }
  const curl = new T.BufferGeometry();
  curl.setAttribute("position", new T.Float32BufferAttribute(curlPos, 3));
  curl.setAttribute("uv", new T.Float32BufferAttribute(curlUv, 2));
  curl.setIndex(curlIndex);
  const lipMat = ivory.clone();
  lipMat.side = T.DoubleSide;
  lipMat.onBeforeCompile = ivory.onBeforeCompile;
  lipMat.customProgramCacheKey = ivory.customProgramCacheKey;
  mesh(curl, lipMat, foldLip, 0.025);
  // Recessed top/foot surfaces close the cutaway; the gap must expose earth, never the sky.
  paving(2.6, 0.72, 0.1, limestone, 0.68, 0.86, 2.43, root, 966);
  stone(0.68, 0.55, 2.7, 0.78, 0.07, 0.32, redEarth, root, 0.02);
  for (let i = 0; i < 35; i++)
    stone(
      0.18 + rand() * 1.05,
      0.62 + rand() * 0.14,
      2.65 + rand() * 0.25,
      0.03 + rand() * 0.075,
      0.03 + rand() * 0.025,
      0.035 + rand() * 0.045,
      i % 3 ? sand : edge,
      root,
      0.15,
    );
  block(1.5, 0.27, 0.22, 0.035, edge, 0.68, 0.65, 2.37, root, 0.04);
  // Hand-laid steps drift gently as they approach the observatory entrance.
  for (let i = 0; i < 7; i++) {
    const t = i / 6,
      x = 0.9 - t * 0.85,
      z = 2.28 - t * 1.86,
      y = 0.96 + i * 0.045;
    const step = paving(
      1.05 - i * 0.035,
      0.48,
      0.16,
      limestone,
      x,
      y,
      z,
      root,
      120 + i,
    );
    step.rotation.y = -0.14 + Math.sin(i * 2) * 0.06;
  }
  // A tapering ceramic foundation, with an actual deep arched doorway.
  const building = new T.Group();
  building.position.set(-0.35, 1.18, -0.59);
  root.add(building);
  paving(2.85, 2.25, 0.24, limestone, -0.35, 1.02, -0.27, root, 861);
  const wall = new T.Shape();
  wall.moveTo(-1.35, 0);
  wall.lineTo(1.35, 0);
  wall.lineTo(0.99, 1.17);
  wall.quadraticCurveTo(0, 1.31, -0.99, 1.17);
  wall.closePath();
  const door = new T.Path();
  door.moveTo(-0.43, 0.04);
  door.lineTo(-0.43, 0.49);
  door.bezierCurveTo(-0.43, 0.97, 0.43, 0.97, 0.43, 0.49);
  door.lineTo(0.43, 0.04);
  door.closePath();
  wall.holes.push(door);
  for (const x of [-0.84, 0.84]) {
    const hole = new T.Path();
    hole.absarc(x, 0.55, 0.105, 0, Math.PI * 2, true);
    wall.holes.push(hole);
  }
  const facade = mesh(
    new T.ExtrudeGeometry(wall, {
      depth: 0.48,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 3,
      steps: 1,
      curveSegments: 36,
    }),
    ivory,
    building,
    0.008,
  );
  const facePosition = facade.geometry.attributes.position;
  for (let i = 0; i < facePosition.count; i++) {
    const x = facePosition.getX(i),
      y = facePosition.getY(i),
      r = 1.4 - y * 0.3;
    facePosition.setZ(
      i,
      Math.sqrt(Math.max(0.035, r * r - x * x)) * 0.9 -
        (0.48 - facePosition.getZ(i)) * 0.6,
    );
  }
  facade.geometry.computeVertexNormals();
  const backWall = mesh(
    new T.CylinderGeometry(
      1.02,
      1.38,
      1.12,
      72,
      14,
      true,
      Math.PI / 2,
      Math.PI,
    ),
    ivory,
    building,
    0.045,
  );
  backWall.position.y = 0.56;
  backWall.scale.z = 0.95;
  const doorway = new T.Mesh(new T.PlaneGeometry(0.78, 0.91), dark);
  doorway.position.set(0, 0.41, 0.69);
  building.add(doorway);
  // Curved door ribs and receding tiles supply an actual sense of interior depth.
  for (let i = 0; i < 3; i++)
    tube(
      [
        [-0.39, 0.08, 0.72 - i * 0.09],
        [0, 0.69, 0.72 - i * 0.09],
        [0.39, 0.08, 0.72 - i * 0.09],
      ],
      0.025,
      edge,
      building,
    );
  block(0.8, 0.065, 0.68, 0.025, limestone, 0, 0.02, 0.91, building, 0.03);
  for (const s of [-1, 1]) {
    const buttress = block(
      0.23,
      1.06,
      0.92,
      0.045,
      ivory,
      s * 1.03,
      0.49,
      0.5,
      building,
      0.035,
    );
    buttress.rotation.z = s * 0.2;
  }
  const ring = mesh(
    new T.CylinderGeometry(0.98, 1.08, 0.12, 100, 2),
    ivory,
    building,
    0.02,
  );
  ring.position.y = 1.22;
  const bearingMat = surface("#6f8b70", "copper");
  bearingMat.roughness = 0.92;
  bearingMat.metalness = 0.45;
  const bearing = mesh(
    new T.CylinderGeometry(0.65, 0.71, 0.1, 80, 2),
    bearingMat,
    building,
    0.009,
  );
  bearing.position.y = 1.36;
  // Wide, broken concave shell. Three separately hinged sectors become the reversible fold.
  const dish = new T.Group();
  dish.position.set(-0.35, 3.98, -0.69);
  dish.rotation.set(-0.27, 0.2, -0.13);
  root.add(dish);
  const petals: T.Group[] = [];
  const radiusAt = (a: number) => {
    const notch =
      Math.exp(-Math.pow((a - 0.55) / 0.22, 2)) * 0.5 +
      Math.exp(-Math.pow((a - 1.24) / 0.14, 2)) * 0.26;
    return 1.62 - notch + 0.018 * Math.sin(a * 19) + 0.012 * Math.sin(a * 37);
  };
  const bowlZ = (r: number) => -1.08 + 0.46 * r * r;
  for (let sector = 0; sector < 3; sector++) {
    const p = new T.Group();
    dish.add(p);
    petals.push(p);
    const from = (sector * Math.PI * 2) / 3 + 0.0015,
      to = ((sector + 1) * Math.PI * 2) / 3 - 0.002,
      segments = 88,
      rings = 48,
      pos = [],
      uv = [],
      idx = [];
    for (let side = 0; side < 2; side++)
      for (let j = 0; j <= rings; j++)
        for (let i = 0; i <= segments; i++) {
          const a = from + ((to - from) * i) / segments,
            r = (0.01 + (j / rings) * 0.99) * radiusAt(a);
          pos.push(Math.cos(a) * r, Math.sin(a) * r, bowlZ(r) - side * 0.135);
          uv.push(
            (Math.cos(a) * r + 1.7) * 0.75,
            (Math.sin(a) * r + 1.7) * 0.75,
          );
          if (j < rings && i < segments) {
            const n =
                side * (rings + 1) * (segments + 1) + j * (segments + 1) + i,
              b = n + segments + 1;
            if (side) idx.push(n, n + 1, b, n + 1, b + 1, b);
            else idx.push(n, b, n + 1, n + 1, b, b + 1);
          }
        }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    mesh(g, ivory, p, 0.005);
    const rimPos = [],
      rimUv = [],
      rimIdx = [];
    for (let i = 0; i <= segments; i++) {
      const a = from + ((to - from) * i) / segments,
        r = radiusAt(a);
      for (let side = 0; side < 2; side++) {
        rimPos.push(Math.cos(a) * r, Math.sin(a) * r, bowlZ(r) - side * 0.135);
        rimUv.push((i / segments) * 4, side * 0.3);
      }
      if (i < segments) {
        const n = i * 2;
        rimIdx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
      }
    }
    const rg = new T.BufferGeometry();
    rg.setAttribute("position", new T.Float32BufferAttribute(rimPos, 3));
    rg.setAttribute("uv", new T.Float32BufferAttribute(rimUv, 2));
    rg.setIndex(rimIdx);
    mesh(rg, edge, p, 0.015);
    // Close the radial fractures too, so opening a sector reveals a solid clay wall.
    for (const [a, reverse] of [
      [from, true],
      [to, false],
    ] as const) {
      const vertices = [],
        indices = [],
        uvs = [];
      for (let j = 0; j <= rings; j++) {
        const r = (0.01 + (j / rings) * 0.99) * radiusAt(a);
        for (let side = 0; side < 2; side++) {
          vertices.push(
            Math.cos(a) * r,
            Math.sin(a) * r,
            bowlZ(r) - side * 0.135,
          );
          uvs.push(r, side * 0.2);
        }
        if (j < rings) {
          const n = j * 2;
          if (reverse) indices.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
          else indices.push(n, n + 2, n + 1, n + 2, n + 3, n + 1);
        }
      }
      const fracture = new T.BufferGeometry();
      fracture.setAttribute(
        "position",
        new T.Float32BufferAttribute(vertices, 3),
      );
      fracture.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
      fracture.setIndex(indices);
      mesh(fracture, edge, p, 0.004);
    }
    // Thin warm mineral seams sit within the concavity and follow its actual curvature.
    for (let k = 0; k < 4; k++) {
      const a = from + ((to - from) * (k + 0.4)) / 4,
        pts = [];
      for (let i = 0; i <= 25; i++) {
        const r = 0.3 + (i / 25) * (radiusAt(a) - 0.37);
        pts.push([Math.cos(a) * r, Math.sin(a) * r, bowlZ(r) + 0.006]);
      }
      tube(pts, 0.008, gold, p, 28);
    }
    for (let j = 0; j < 2; j++) {
      const rr = 0.85 + j * 0.43,
        pts = [];
      for (let i = 0; i <= 70; i++) {
        const a = from + ((to - from) * i) / 70;
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr, bowlZ(rr) + 0.008]);
      }
      tube(pts, 0.008, gold, p, 70);
    }
    // Broken rim chips expose clay instead of merely printing scratches on the surface.
    for (let k = 0; k < 14; k++) {
      const a = from + (to - from) * rand(),
        r = radiusAt(a);
      const chip = block(
        0.018 + rand() * 0.025,
        0.028 + rand() * 0.025,
        0.13,
        0.004,
        edge,
        Math.cos(a) * (r - 0.02),
        Math.sin(a) * (r - 0.02),
        bowlZ(r) - 0.065,
        p,
        0.01,
      );
      chip.rotation.z = a;
    }
  }
  // Ceramic yoke and patinated hinges anchor the receiver to the pedestal.
  for (const s of [-1, 1]) {
    const arm = block(
      0.25,
      1.1,
      0.37,
      0.07,
      ivory,
      -0.35 + s * 0.95,
      3.03,
      -0.59,
      root,
      0.035,
    );
    arm.rotation.z = -s * 0.2;
    const cap = mesh(
      new T.CylinderGeometry(0.17, 0.17, 0.13, 48),
      copper,
      root,
      0.01,
    );
    cap.rotation.z = Math.PI / 2;
    cap.position.set(-0.35 + s * 1.02, 3.45, -0.59);
    stone(-0.35 + s * 1.1, 3.45, -0.59, 0.025, 0.1, 0.1, patina, root, 0.1);
  }
  const cradle = new T.Group();
  cradle.position.set(0, -0.45, -0.34);
  cradle.rotation.set(0.16, 0.1, -0.35);
  dish.add(cradle);
  // Faceted amethyst: layered flat normals, irregular crown and a darker interior core.
  const crystalMat = new T.MeshPhysicalMaterial({
    color: "#b57ccb",
    roughness: 0.09,
    metalness: 0.05,
    clearcoat: 0.8,
    clearcoatRoughness: 0.19,
    transmission: 0.54,
    attenuationColor: new T.Color("#852c9c"),
    attenuationDistance: 1.7,
    envMapIntensity: 2.2,
    thickness: 0.6,
    ior: 1.48,
    vertexColors: true,
  });
  function crystalGeom() {
    const points: T.Vector3[] = [];
    for (let ring = 0; ring < 4; ring++)
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + ring * 0.17,
          r =
            ring === 0 ? 0.24 : ring === 3 ? 0.26 : 0.46 + hash(i, ring) * 0.12;
        points.push(
          new T.Vector3(
            Math.cos(a) * r,
            [-0.52, -0.2, 0.2, 0.58][ring] + (hash(i, ring + 8) - 0.5) * 0.11,
            Math.sin(a) * r,
          ),
        );
      }
    const g = new ConvexGeometry(points),
      col: number[] = [];
    for (let i = 0; i < g.attributes.position.count; i++) {
      const c = new T.Color().setHSL(
        0.78 + hash(Math.floor(i / 3), 3) * 0.035,
        0.36,
        0.58 + hash(Math.floor(i / 3), 7) * 0.17,
      );
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    return g;
  }
  const crystal = new T.Mesh(crystalGeom(), crystalMat);
  crystal.castShadow = true;
  cradle.add(crystal);
  crystal.rotation.set(0.1, -0.2, 0.08);
  for (let i = 0; i < 3; i++) {
    const coil = mesh(
      new T.TorusGeometry(0.59 + i * 0.018, 0.052, 12, 100),
      copper,
      cradle,
      0.003,
    );
    coil.rotation.x = 0.88;
    coil.position.y = -0.36 + i * 0.2;
    for (let j = 0; j < 5; j++) {
      const a = (j / 5) * Math.PI * 2 + 0.4;
      stone(
        Math.cos(a) * 0.6,
        coil.position.y + Math.sin(a) * 0.45,
        Math.sin(a) * 0.31,
        0.06,
        0.015,
        0.016,
        patina,
        cradle,
        0.1,
      );
    }
  }
  // Basalt outcrops: broad irregular planes, localized copper-green mineral veins.
  const rockSites = [
    [-2.58, 1.27, -0.75, 0.64, 0.87, 0.55],
    [-2.89, 1.02, 0.38, 0.43, 0.4, 0.56],
    [2.48, 1.18, -0.86, 0.52, 0.77, 0.5],
    [2.8, 1.01, 0.24, 0.41, 0.39, 0.5],
    [-1.95, 1.01, 1.57, 0.46, 0.28, 0.37],
    [1.8, 1.01, -1.93, 0.7, 0.29, 0.32],
  ];
  for (let k = 0; k < rockSites.length; k++) {
    const [x, y, z, sx, sy, sz] = rockSites[k];
    stone(x, y, z, sx, sy, sz, rock, root, 0.2);
  }
  // Quiet ceramic witnesses. Their purple insets echo the core without mascot anatomy.
  const guardians: T.Group[] = [];
  for (const [x, z, size] of [
    [-1.43, 1.43, 0.75],
    [1.64, 0.9, 0.52],
    [1.5, -1.15, 0.7],
  ]) {
    const g = new T.Group();
    g.position.set(x, groundY(x, z), z);
    g.rotation.y = -0.2;
    root.add(g);
    guardians.push(g);
    const shape = new T.Shape();
    shape.moveTo(-0.26, 0);
    shape.lineTo(0.26, 0);
    shape.lineTo(0.245, 0.53);
    shape.bezierCurveTo(0.23, 0.9, -0.23, 0.9, -0.245, 0.53);
    shape.closePath();
    const body = mesh(
      new T.ExtrudeGeometry(shape, {
        depth: 0.19,
        bevelEnabled: true,
        bevelSize: 0.055,
        bevelThickness: 0.045,
        bevelSegments: 4,
        steps: 1,
        curveSegments: 30,
      }),
      ivory,
      g,
      0.025,
    );
    g.scale.setScalar(size);
    const gem = mesh(new T.SphereGeometry(0.064, 24, 16), crystalMat, g);
    gem.position.set(0.065, 0.59, 0.25);
    gem.scale.z = 0.48;
    tube(
      [
        [0.035, 0.47, 0.251],
        [-0.08, 0.32, 0.251],
        [-0.12, 0.13, 0.251],
      ],
      0.014,
      gold,
      g,
    );
  }
  // Life grows in the contact zones: tiny instanced cushions, blades and seed branches.
  const mossPositions: { x: number; y: number; z: number; s: number }[] = [];
  for (let i = 0; i < 2600; i++) {
    const x = (rand() - 0.5) * 6.5,
      z = (rand() - 0.5) * 4.55;
    if (
      Math.pow(Math.abs(x) / 3.4, 3.636) + Math.pow(Math.abs(z) / 2.5, 3.636) >
      0.94
    )
      continue;
    const pathX = 0.9 - ((2.28 - z) / 1.86) * 0.85,
      nearPath = z > 0.25 && z < 2.5 && Math.abs(x - pathX) < 0.65;
    const buildingArea = Math.abs(x + 0.35) < 1.25 && z < 0.65 && z > -1.6;
    if (nearPath || buildingArea) continue;
    if (fbm(x * 1.2 + 8, z * 1.2 + 2) < 0.44) continue;
    mossPositions.push({
      x,
      y: groundY(x, z) + 0.03,
      z,
      s: 0.035 + rand() * 0.075,
    });
  }
  const carpetPos: number[] = [],
    carpetColors: number[] = [],
    carpetIdx: number[] = [];
  const cells = 112;
  for (let j = 0; j <= cells; j++)
    for (let i = 0; i <= cells; i++) {
      const x = -3.25 + (i / cells) * 6.5,
        z = -2.32 + (j / cells) * 4.64;
      carpetPos.push(
        x,
        groundY(x, z) + 0.035 + noise(x * 23, z * 23) * 0.025,
        z,
      );
      const color = new T.Color("#3c4213").lerp(
        new T.Color("#8c7926"),
        noise(x * 13, z * 13),
      );
      carpetColors.push(color.r, color.g, color.b);
      if (i < cells && j < cells) {
        const pathX = 0.9 - ((2.28 - z) / 1.86) * 0.85,
          walk = z > 0.25 && z < 2.5 && Math.abs(x - pathX) < 0.64,
          house = Math.abs(x + 0.35) < 1.28 && z < 0.65 && z > -1.6;
        if (
          Math.pow(Math.abs(x) / 3.4, 3.636) +
            Math.pow(Math.abs(z) / 2.5, 3.636) <
            0.94 &&
          !walk &&
          !house &&
          fbm(x * 1.2 + 8, z * 1.2 + 2) > 0.43
        ) {
          const n = j * (cells + 1) + i;
          carpetIdx.push(
            n,
            n + cells + 1,
            n + 1,
            n + 1,
            n + cells + 1,
            n + cells + 2,
          );
        }
      }
    }
  const carpetGeo = new T.BufferGeometry();
  carpetGeo.setAttribute(
    "position",
    new T.Float32BufferAttribute(carpetPos, 3),
  );
  carpetGeo.setAttribute(
    "color",
    new T.Float32BufferAttribute(carpetColors, 3),
  );
  carpetGeo.setIndex(carpetIdx);
  carpetGeo.computeVertexNormals();
  const carpet = new T.Mesh(
    carpetGeo,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  );
  carpet.receiveShadow = true;
  root.add(carpet);
  const mossColors = ["#6a681d", "#9c8a2e", "#4a5217", "#b0a247"];
  const patch = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshStandardMaterial({ color: "#ffffff", roughness: 0.94 }),
    mossPositions.length,
  );
  const dummy = new T.Object3D();
  for (let i = 0; i < mossPositions.length; i++) {
    const p = mossPositions[i];
    dummy.position.set(p.x, p.y, p.z);
    dummy.scale.set(p.s * 0.6, p.s * 0.3, p.s * 0.65);
    dummy.rotation.set(0, rand() * 6, 0.1);
    dummy.updateMatrix();
    patch.setMatrixAt(i, dummy.matrix);
    patch.setColorAt(i, new T.Color(mossColors[i % 4]));
  }
  patch.receiveShadow = true;
  root.add(patch);
  const grassPos: number[] = [],
    grassColors: number[] = [],
    grassIdx: number[] = [];
  function blade(
    x: number,
    y: number,
    z: number,
    h: number,
    a: number,
    w: number,
    color: T.Color,
  ) {
    const n = grassPos.length / 3,
      dx = Math.cos(a) * w,
      dz = Math.sin(a) * w,
      bend = 0.025;
    grassPos.push(
      x - dx,
      y,
      z - dz,
      x + dx,
      y,
      z + dz,
      x + Math.cos(a) * bend,
      y + h,
      z + Math.sin(a) * bend,
    );
    const midX = x + Math.cos(a) * bend * 0.35,
      midZ = z + Math.sin(a) * bend * 0.35;
    grassPos.splice(
      grassPos.length - 3,
      3,
      midX + dx * 0.55,
      y + h * 0.55,
      midZ + dz * 0.55,
      midX - dx * 0.55,
      y + h * 0.55,
      midZ - dz * 0.55,
      x + Math.cos(a) * bend * 2,
      y + h,
      z + Math.sin(a) * bend * 2,
    );
    for (let j = 0; j < 5; j++) {
      const light = 0.52 + j * 0.12;
      grassColors.push(color.r * light, color.g * light, color.b * light);
    }
    grassIdx.push(n, n + 1, n + 2, n, n + 2, n + 3, n + 3, n + 2, n + 4);
  }
  for (let i = 0; i < 16000; i++) {
    const p = mossPositions[Math.floor(rand() * mossPositions.length)];
    blade(
      p.x + (rand() - 0.5) * 0.07,
      p.y + 0.025,
      p.z + (rand() - 0.5) * 0.07,
      0.05 + rand() * 0.1,
      rand() * 6,
      0.012,
      new T.Color(mossColors[i % 4]),
    );
  }
  const grassGeo = new T.BufferGeometry();
  grassGeo.setAttribute("position", new T.Float32BufferAttribute(grassPos, 3));
  grassGeo.setAttribute("color", new T.Float32BufferAttribute(grassColors, 3));
  grassGeo.setIndex(grassIdx);
  grassGeo.computeVertexNormals();
  const grass = new T.Mesh(
    grassGeo,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 1,
      side: T.DoubleSide,
    }),
  );
  grass.castShadow = grass.receiveShadow = true;
  root.add(grass);
  // Tall dry stalks frame the ceramic silhouette. Small seed heads give miniature scale.
  for (const [x, z, height] of [
    [-2.27, -0.85, 1.55],
    [2.62, -0.32, 1.17],
    [-2.65, 1.23, 0.83],
    [2.54, 1.35, 0.74],
    [-1.8, -1.9, 1.1],
  ]) {
    const y = groundY(x, z);
    tube(
      [
        [x, y, z],
        [x + 0.03, y + height * 0.55, z + 0.03],
        [x - 0.1, y + height, z],
      ],
      0.012,
      edge,
      root,
      22,
    );
    for (let j = 0; j < 8; j++) {
      const t = 0.34 + j * 0.08,
        side = j % 2 ? 1 : -1,
        xx = x + side * (0.16 + rand() * 0.12),
        yy = y + height * t + 0.13,
        zz = z + (rand() - 0.5) * 0.22;
      tube(
        [
          [x + 0.02, y + height * t, z],
          [xx, yy - 0.05, zz],
          [xx, yy, zz],
        ],
        0.007,
        edge,
        root,
        10,
      );
      stone(xx, yy, zz, 0.028, 0.044, 0.029, sand, root, 0.1);
    }
  }
  // Small fragments laid where the vessel has chipped, never scattered uniformly.
  for (let i = 0; i < 22; i++) {
    const a = rand() * 6.28,
      r = 1.25 + rand() * 0.35;
    const x = -0.35 + Math.cos(a) * r,
      z = -0.6 + Math.sin(a) * r;
    if (z > 0.5 && Math.abs(x) < 0.6) continue;
    const s = block(
      0.08 + rand() * 0.13,
      0.025 + rand() * 0.03,
      0.08,
      0.015,
      i % 3 ? ivory : edge,
      x,
      groundY(x, z) + 0.025,
      z,
      root,
      0.03,
    );
    s.rotation.y = rand() * 6;
  }
  const stool = new T.Group();
  stool.position.set(2.3, 0.98, 1.46);
  root.add(stool);
  for (const [x, z] of [
    [-0.1, -0.1],
    [0.1, -0.1],
    [0, 0.12],
  ])
    tube(
      [
        [x * 1.3, 0, z * 1.3],
        [x, 0.23, z],
      ],
      0.018,
      copper,
      stool,
      8,
    );
  const seat = mesh(
    new T.CylinderGeometry(0.2, 0.19, 0.045, 40),
    limestone,
    stool,
    0.006,
  );
  seat.position.y = 0.24;
  const trailCurve = new T.CatmullRomCurve3([
    new T.Vector3(-0.22, 3.7, 0.12),
    new T.Vector3(0.42, 2.7, 0.64),
    new T.Vector3(1.16, 1.7, 1.01),
    new T.Vector3(2.05, 1.34, 1.48),
  ]);
  const trailMat = new T.MeshStandardMaterial({
    color: "#e9cc83",
    emissive: "#efc064",
    emissiveIntensity: 0.75,
    roughness: 0.32,
  });
  mesh(new T.TubeGeometry(trailCurve, 80, 0.006, 6, false), trailMat, root);
  const particle = mesh(new T.SphereGeometry(0.037, 20, 14), trailMat, root);
  const dent = stone(
    2.04,
    groundY(2.04, 1.48) + 0.005,
    1.48,
    0.07,
    0.006,
    0.07,
    edge,
    root,
    0.01,
  );
  // Keep animated nodes out of the terrain batch; bake their static detail locally.
  petals.forEach(batchStatic);
  batchStatic(building);
  batchStatic(cradle);
  guardians.forEach(batchStatic);
  batchStatic(stool);
  // Particle and dent move directly under root and must retain their own geometry.
  const terrain = new T.Group();
  for (const child of [...root.children]) {
    if (child instanceof T.Mesh && child !== particle && child !== dent)
      terrain.add(child);
  }
  root.add(terrain);
  batchStatic(terrain);
  function animate(state: ReturnType<typeof physicalState>) {
    petals.forEach((p, i) => {
      p.rotation.y = state.fold * (i - 1) * 0.19;
      p.rotation.x = state.fold * (i === 0 ? -0.14 : 0.08);
    });
    foldLip.rotation.x = -state.fold * 0.31;
    crystal.rotation.y = -0.2 + state.fold * 0.3;
    guardians.forEach(
      (g, i) => (g.rotation.z = state.imp * (i === 1 ? 1 : -0.4)),
    );
    stool.rotation.z = state.stool;
    dent.scale.y = 0.006 * (1 + state.fold * 3);
    particle.position.copy(trailCurve.getPoint(state.t));
  }
  return {
    dish,
    cradle,
    crystal,
    guardians,
    trailCurve,
    particle,
    animate,
    moving: [...petals, foldLip, crystal, ...guardians, stool, dent, particle],
    materials,
    petals,
  };
}
