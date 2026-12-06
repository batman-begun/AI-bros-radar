import * as T from "three";
import { noise, hash } from "./sculpt";

const curvatureRadius = 1.86,
  curvatureScale = 1.35;
export const receiverResolution = { rings: 64, segments: 96, edgeSteps: 8 };
/** The major broken silhouette is retained; the wall beneath it is now a normal-offset solid. */
export function receiverRadius(a: number) {
  const notch =
    Math.max(0, 1 - Math.abs(a - 0.55) / 0.28) * 0.5 +
    Math.max(0, 1 - Math.abs(a - 1.24) / 0.19) * 0.26;
  const t = (a / (Math.PI * 2)) * 72,
    k = Math.floor(t),
    f = t - k;
  const chip =
    T.MathUtils.lerp(hash((k + 72) % 72, 903), hash((k + 73) % 72, 903), f) -
    0.5;
  return 1.62 - notch + chip * 0.035;
}
export function receiverDepth(r: number) {
  return (
    -1.18 +
    curvatureScale * (curvatureRadius - Math.sqrt(curvatureRadius ** 2 - r * r))
  );
}
const wear = (x: number, y: number) => (noise(x * 14, y * 14, 4) - 0.5) * 0.005;
export function receiverInner(a: number, r: number) {
  const x = Math.cos(a) * r,
    y = Math.sin(a) * r;
  return new T.Vector3(x, y, receiverDepth(r) + wear(x, y));
}
export function receiverNormal(a: number, r: number) {
  const x = Math.cos(a) * r,
    y = Math.sin(a) * r,
    eps = 0.0005;
  const slope = (curvatureScale * r) / Math.sqrt(curvatureRadius ** 2 - r * r);
  const dx = (wear(x + eps, y) - wear(x - eps, y)) / (2 * eps),
    dy = (wear(x, y + eps) - wear(x, y - eps)) / (2 * eps);
  return new T.Vector3(
    -Math.cos(a) * slope - dx,
    -Math.sin(a) * slope - dy,
    1,
  ).normalize();
}
export function receiverThickness(a: number, r: number) {
  const fade = T.MathUtils.smoothstep(r, 0.1, 0.8);
  return (
    0.2 +
    fade * (0.018 * Math.sin(a * 3) + 0.014 * Math.sin(a * 11 + 0.4)) +
    0.025 * (1 - r / 1.7)
  );
}
export function receiverOuter(a: number, r: number) {
  return receiverInner(a, r).addScaledVector(
    receiverNormal(a, r),
    -receiverThickness(a, r),
  );
}
/** Continuous rounded/chipped cross-section; both endpoints meet their respective glaze exactly. */
function wallPoint(a: number, u: number, t: number) {
  const r = u * receiverRadius(a),
    front = receiverInner(a, r),
    back = receiverOuter(a, r);
  const p = front.lerp(back, t),
    bulge = Math.sin(t * Math.PI) * 0.018 * u ** 8;
  p.x += Math.cos(a) * bulge;
  p.y += Math.sin(a) * bulge;
  const chip = (noise(Math.cos(a) * 31, Math.sin(a) * 31, t * 5) - 0.5) * 0.018;
  p.addScaledVector(
    receiverNormal(a, r),
    chip * Math.sin(t * Math.PI) ** 2 * u ** 8,
  );
  return p;
}
function geometry(
  pos: number[],
  uv: number[],
  indices: number[],
  normals?: number[],
) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setAttribute(
    "color",
    new T.Float32BufferAttribute(new Float32Array(pos.length).fill(1), 3),
  );
  g.setIndex(indices);
  if (normals)
    g.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  else g.computeVertexNormals();
  g.userData = { ...receiverResolution };
  return g;
}
export function buildReceiverSector(from: number, to: number) {
  const { rings, segments, edgeSteps } = receiverResolution;
  const surface = (back: boolean) => {
    const pos: number[] = [],
      uv: number[] = [],
      idx: number[] = [],
      norm: number[] = [];
    for (let j = 0; j <= rings; j++)
      for (let i = 0; i <= segments; i++) {
        const a = T.MathUtils.lerp(from, to, i / segments),
          r = (j / rings) * receiverRadius(a);
        const p = back ? receiverOuter(a, r) : receiverInner(a, r),
          n = receiverNormal(a, r).multiplyScalar(back ? -1 : 1);
        pos.push(...p.toArray());
        norm.push(...n.toArray());
        uv.push(p.x, p.y);
        if (j < rings && i < segments) {
          const n = j * (segments + 1) + i,
            b = n + segments + 1;
          const triangles =
            j === 0 ? [n + 1, b, b + 1] : [n, b, n + 1, n + 1, b, b + 1];
          if (back)
            for (let k = 0; k < triangles.length; k += 3)
              idx.push(triangles[k], triangles[k + 2], triangles[k + 1]);
          else idx.push(...triangles);
        }
      }
    return geometry(pos, uv, idx, norm);
  };
  const pos: number[] = [],
    uv: number[] = [],
    idx: number[] = [];
  for (let j = 0; j <= edgeSteps; j++)
    for (let i = 0; i <= segments; i++) {
      const a = T.MathUtils.lerp(from, to, i / segments),
        p = wallPoint(a, 1, j / edgeSteps);
      pos.push(...p.toArray());
      uv.push((i / segments) * 4, (j / edgeSteps) * 0.25);
      if (j < edgeSteps && i < segments) {
        const n = j * (segments + 1) + i,
          b = n + segments + 1;
        idx.push(n, b, n + 1, n + 1, b, b + 1);
      }
    }
  const rim = geometry(pos, uv, idx);
  for (let j = 0; j < edgeSteps; j++)
    rim.addGroup(
      j * segments * 6,
      segments * 6,
      j === 0 ? 0 : j === edgeSteps - 1 ? 2 : 1,
    );
  const capPos: number[] = [],
    capUv: number[] = [],
    capIdx: number[] = [];
  for (let edge = 0; edge < 2; edge++)
    for (let j = 0; j <= rings; j++)
      for (let k = 0; k <= edgeSteps; k++) {
        const a = edge ? to : from,
          p = wallPoint(a, j / rings, k / edgeSteps);
        capPos.push(...p.toArray());
        capUv.push((j / rings) * 2, (k / edgeSteps) * 0.25);
        if (j < rings && k < edgeSteps) {
          const n =
              edge * (rings + 1) * (edgeSteps + 1) + j * (edgeSteps + 1) + k,
            b = n + edgeSteps + 1;
          if (edge) capIdx.push(n, b, n + 1, n + 1, b, b + 1);
          else capIdx.push(n, n + 1, b, n + 1, b + 1, b);
        }
      }
  return {
    inner: surface(false),
    outer: surface(true),
    rim,
    fractures: geometry(capPos, capUv, capIdx),
  };
}
