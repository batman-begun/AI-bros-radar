import * as T from "three";
import {
  mergeGeometries,
  mergeVertices,
} from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { TessellateModifier } from "three/addons/modifiers/TessellateModifier.js";
export const seed = 640;
export function random(seedValue = seed) {
  let state = seedValue;
  return () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const hash = (x: number, y: number, z = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + 640) * 43758.5453123;
  return v - Math.floor(v);
};
const lerp = T.MathUtils.lerp;
export function noise(x: number, y: number, z = 0): number {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    iz = Math.floor(z);
  let u = x - ix,
    v = y - iy,
    w = z - iz;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  w = w * w * (3 - 2 * w);
  const at = (z: number) =>
    lerp(
      lerp(hash(ix, iy, z), hash(ix + 1, iy, z), u),
      lerp(hash(ix, iy + 1, z), hash(ix + 1, iy + 1, z), u),
      v,
    );
  return lerp(at(iz), at(iz + 1), w);
}
export const fbm = (x: number, y: number, z = 0) =>
  noise(x, y, z) * 0.58 +
  noise(x * 2.13, y * 2.13, z * 2.13) * 0.27 +
  noise(x * 5.71, y * 5.71, z * 5.71) * 0.15;
/** Mineral cell distance drives both the broken relief and its exposed warm edges. */
export function mineralSeam(x: number, y: number, z: number) {
  x *= 4.8;
  y *= 4.8;
  z *= 4.8;
  let first = 100,
    second = 100;
  for (let k = -1; k <= 1; k++)
    for (let j = -1; j <= 1; j++)
      for (let i = -1; i <= 1; i++) {
        const a = Math.floor(x) + i,
          b = Math.floor(y) + j,
          c = Math.floor(z) + k;
        const d =
          (a + hash(a, b, c) - x) ** 2 +
          (b + hash(a + 23, b, c) - y) ** 2 +
          (c + hash(a, b + 41, c) - z) ** 2;
        if (d < first) {
          second = first;
          first = d;
        } else if (d < second) second = d;
      }
  return (
    1 -
    T.MathUtils.smoothstep(Math.sqrt(second) - Math.sqrt(first), 0.012, 0.11)
  );
}
export function finish(g: T.BufferGeometry, amplitude = 0, kind = "") {
  if (g.type === "ExtrudeGeometry") {
    const source = g;
    g = new TessellateModifier(0.16, 6).modify(source);
    source.dispose();
  }
  const p = g.attributes.position,
    colors = [];
  const normals = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      n = (fbm(x * 9, y * 9, z * 9) - 0.5) * amplitude;
    p.setXYZ(
      i,
      x + n * (normals?.getX(i) ?? 1),
      y + n * (normals?.getY(i) ?? 1),
      z + n * (normals?.getZ(i) ?? 1),
    );
    const c = 0.82 + 0.18 * fbm(x * 4 + 2, y * 4, z * 4);
    if (kind === "rock") {
      const vein = mineralSeam(x, y, z);
      const tint = new T.Color("#709783").lerp(
        new T.Color("#ce854e"),
        vein * 0.8,
      );
      colors.push(tint.r * c, tint.g * c, tint.b * c);
    } else colors.push(c, c * 0.97, c * 0.92);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}
export function mesh(
  g: T.BufferGeometry,
  m: T.Material,
  parent: T.Object3D,
  amplitude = 0,
) {
  const o = new T.Mesh(finish(g, amplitude, m.userData.finish), m);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}
export function stone(
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  sz: number,
  m: T.Material,
  parent: T.Object3D,
  rough = 0.08,
) {
  const detail = Math.max(sx, sy, sz) < 0.25 ? 2 : 18;
  const g = mergeVertices(new T.IcosahedronGeometry(1, detail)),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const creases = m.userData.finish === "rock" ? mineralSeam(x, y, z) : 0;
    const n =
      1 + (fbm(x * 2 + 2, y * 2, z * 2) - 0.5) * rough * 4 - creases * 0.09;
    p.setXYZ(i, x * n, y * n, z * n);
  }
  const o = mesh(g, m, parent, 0.008);
  o.position.set(x, y, z);
  o.scale.set(sx, sy, sz);
  return o;
}
export function block(
  w: number,
  h: number,
  d: number,
  r: number,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  parent: T.Object3D,
  rough = 0.012,
) {
  const o = mesh(
    new RoundedBoxGeometry(w, h, d, Math.max(w, h, d) > 0.6 ? 7 : 3, r),
    m,
    parent,
    rough,
  );
  o.position.set(x, y, z);
  return o;
}
/** Irregular stone paving with a closed underside and a chipped, bevelled contour. */
export function paving(
  w: number,
  d: number,
  h: number,
  m: T.Material,
  x: number,
  y: number,
  z: number,
  parent: T.Object3D,
  seedValue: number,
) {
  const shape = new T.Shape(),
    rand = random(seedValue);
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2,
      s = Math.sin(a),
      c = Math.cos(a),
      jitter = 1 + (rand() - 0.5) * 0.065;
    const u = Math.sign(c) * Math.abs(c) ** 0.34 * w * 0.5 * jitter,
      v = Math.sign(s) * Math.abs(s) ** 0.34 * d * 0.5 * jitter;
    if (i) shape.lineTo(u, v);
    else shape.moveTo(u, v);
  }
  shape.closePath();
  const g = new T.ExtrudeGeometry(shape, {
    depth: h,
    steps: 1,
    bevelEnabled: true,
    bevelSize: 0.025,
    bevelThickness: 0.018,
    bevelSegments: 3,
  });
  g.rotateX(-Math.PI / 2).translate(0, -h * 0.5, 0);
  const o = mesh(g, m, parent, 0.045);
  o.position.set(x, y, z);
  return o;
}
export function tube(
  points: number[][],
  radius: number,
  m: T.Material,
  parent: T.Object3D,
  steps = 40,
) {
  const c = new T.CatmullRomCurve3(
    points.map((p) => new T.Vector3(...(p as [number, number, number]))),
  );
  return mesh(new T.TubeGeometry(c, steps, radius, 7, false), m, parent, 0.001);
}
/** Bake only direct, static children. Calling this per moving group preserves its pivot. */
export function batchStatic(parent: T.Object3D) {
  const groups = new Map<T.Material, T.Mesh[]>();
  for (const child of parent.children) {
    if (
      !(child instanceof T.Mesh) ||
      child instanceof T.InstancedMesh ||
      Array.isArray(child.material) ||
      !child.castShadow ||
      !child.receiveShadow
    )
      continue;
    const list = groups.get(child.material) ?? [];
    list.push(child);
    groups.set(child.material, list);
  }
  for (const [material, meshes] of groups) {
    if (meshes.length < 2) continue;
    const parts = meshes.map((m) => {
      m.updateMatrix();
      let part = m.geometry.clone().applyMatrix4(m.matrix);
      if (part.index) {
        const indexed = part;
        part = part.toNonIndexed();
        indexed.dispose();
      }
      // Detail primitives have different UV layouts; unused attributes must agree.
      if (!part.hasAttribute("uv"))
        part.setAttribute(
          "uv",
          new T.Float32BufferAttribute(
            new Float32Array(part.attributes.position.count * 2),
            2,
          ),
        );
      return part;
    });
    const combined = mergeGeometries(parts)!;
    parts.forEach((p) => p.dispose());
    const batch = new T.Mesh(combined, material);
    batch.castShadow = batch.receiveShadow = true;
    batch.name = "static-detail-batch";
    parent.add(batch);
    for (const m of meshes) {
      parent.remove(m);
      m.geometry.dispose();
    }
  }
}
/** Radial slab with a superellipse contour. Layer boundaries wander continuously in x/z. */
export function stratum(
  y0: number,
  y1: number,
  rx: number,
  rz: number,
  m: T.Material,
  parent: T.Object3D,
  layer: number,
  cap = false,
) {
  const around = 256,
    rings = cap ? 40 : 14,
    pos = [],
    uv = [],
    indices = [];
  for (let j = 0; j <= rings; j++)
    for (let i = 0; i <= around; i++) {
      const a = (i / around) * Math.PI * 2,
        s = Math.sin(a),
        c = Math.cos(a),
        r = cap ? j / rings : 1;
      const wav = 1 + 0.014 * Math.sin(a * 7 + 0.4) + 0.012 * Math.sin(a * 13);
      const x = Math.sign(c) * Math.pow(Math.abs(c), 0.55) * rx * wav * r,
        z = Math.sign(s) * Math.pow(Math.abs(s), 0.55) * rz * wav * r;
      let y = cap ? y1 : T.MathUtils.lerp(y0, y1, j / rings);
      const opening =
        Math.exp(-Math.pow((x - 0.68) / 0.58, 4)) *
        T.MathUtils.smoothstep(z / rz, 0.88, 0.97);
      if (!cap && layer === 2)
        y = T.MathUtils.lerp(
          y0,
          T.MathUtils.lerp(y1, 0.53, opening),
          j / rings,
        );
      if (!cap && layer === 3)
        y = T.MathUtils.lerp(
          y0 + opening * 0.18,
          y1 + opening * 0.12,
          j / rings,
        );
      if (cap) y += opening * 0.12;
      y +=
        (noise(x * 0.65 + 3, z * 0.65 + 4) - 0.5) * 0.15 +
        (noise(x * 2 + layer * 0.08, z * 2) - 0.5) * 0.025;
      const relief = cap ? 0 : (noise(x * 11, y * 23, z * 11) - 0.5) * 0.018;
      const edge = cap
        ? Math.pow(r, 18) * 0.04
        : Math.sin((j / rings) * Math.PI) * 0.018 + relief;
      pos.push(x * (1 + edge), y, z * (1 + edge));
      uv.push(
        cap ? (x / rx + 1) * 1.6 : (i / around) * 5,
        cap ? (z / rz + 1) * 1.6 : (y + layer) * 2,
      );
      if (j < rings && i < around) {
        if ((cap || layer === 3) && Math.abs(x - 0.68) < 0.7 && z > 2.43)
          continue;
        const a = j * (around + 1) + i,
          b = a + around + 1;
        if (cap) indices.push(a, a + 1, b, b, a + 1, b + 1);
        else indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  return mesh(g, m, parent, 0.009);
}
