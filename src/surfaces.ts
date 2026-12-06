import * as T from "three";

type Finish =
  | "ceramic"
  | "copper"
  | "steel"
  | "stone"
  | "skin"
  | "horn"
  | "wood";
const fract = (v: number) => v - Math.floor(v);
function hash(x: number, y: number) {
  return fract(Math.sin(x * 127.1 + y * 311.7 + 640) * 43758.5453);
}
function noise(x: number, y: number) {
  const a = Math.floor(x),
    b = Math.floor(y);
  let u = x - a,
    v = y - b;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  return T.MathUtils.lerp(
    T.MathUtils.lerp(hash(a, b), hash(a + 1, b), u),
    T.MathUtils.lerp(hash(a, b + 1), hash(a + 1, b + 1), u),
    v,
  );
}
const fbm = (x: number, y: number) =>
  noise(x, y) * 0.55 +
  noise(x * 2.13, y * 2.13) * 0.27 +
  noise(x * 4.7, y * 4.7) * 0.13 +
  noise(x * 12.1, y * 12.1) * 0.05;
/** Every map is sampled from fixed coordinates: no downloaded textures or runtime random state. */
export function surface(color: string, finish: Finish) {
  const size = 512,
    base = new T.Color(color),
    oxide = new T.Color("#356b60");
  const canvases = Array.from({ length: 3 }, () => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    return c;
  });
  const [ctx, roughCtx, bumpCtx] = canvases.map((c) => c.getContext("2d")!);
  const data = canvases.map(() => new Uint8ClampedArray(size * size * 4));
  const srgb = base.clone().convertLinearToSRGB(),
    oxidized = oxide.clone().convertLinearToSRGB();
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size,
        n = fbm(u * 8, v * 8),
        fine = hash(x, y),
        pores = hash(x * 1.93, y * 1.93) > 0.984 ? 1 : 0;
      let r = srgb.r,
        g = srgb.g,
        b = srgb.b,
        shade = 0.88 + n * 0.2,
        rough = 0.7,
        height = 0.5 + (fine - 0.5) * 0.17;
      if (finish === "copper") {
        const patch = T.MathUtils.smoothstep(
          fbm(u * 13 + 4, v * 13),
          0.49,
          0.67,
        );
        r = T.MathUtils.lerp(r, oxidized.r, patch * 0.85);
        g = T.MathUtils.lerp(g, oxidized.g, patch * 0.85);
        b = T.MathUtils.lerp(b, oxidized.b, patch * 0.85);
        rough = 0.23 + patch * 0.59 + n * 0.12;
        height += n * 0.13;
        shade *= 0.88 + 0.12 * Math.sin(y * 1.9 + noise(u * 16, v * 16) * 7);
      } else if (finish === "ceramic") {
        const stain = T.MathUtils.smoothstep(n, 0.54, 0.75);
        shade *= 1 - stain * 0.12;
        rough = 0.4 + n * 0.34;
        height += pores * 0.16 + n * 0.07;
      } else if (finish === "steel") {
        rough = 0.3 + n * 0.35;
        height += (noise(u * 160, v * 2) - 0.5) * 0.1;
        shade *= 0.92 + Math.sin(x * 1.7) * 0.035;
      } else if (finish === "stone") {
        shade = 0.7 + n * 0.5;
        rough = 0.82 + n * 0.16;
        height += pores * 0.35 + (n - 0.5) * 0.3;
      } else if (finish === "skin") {
        shade = 0.7 + n * 0.5;
        rough = 0.51 + n * 0.3;
        height += (noise(u * 70, v * 70) - 0.5) * 0.16;
      } else if (finish === "horn") {
        shade *= 0.8 + 0.2 * noise(u * 60, v * 3);
        rough = 0.43 + n * 0.2;
        height += (noise(u * 90, v * 3) - 0.5) * 0.27;
      } else {
        const grain = noise(u * 85 + Math.sin(v * 13) * 3, v * 2);
        shade *= 0.62 + grain * 0.55;
        rough = 0.58 + n * 0.27;
        height += (grain - 0.5) * 0.3;
      }
      const i = (y * size + x) * 4;
      data[0].set([r * shade * 255, g * shade * 255, b * shade * 255, 255], i);
      data[1].set([rough * 255, rough * 255, rough * 255, 255], i);
      data[2].set([height * 255, height * 255, height * 255, 255], i);
    }
  for (let i = 0; i < 3; i++)
    canvases[i]
      .getContext("2d")!
      .putImageData(new ImageData(data[i], size, size), 0, 0);
  // Fine crazing branches beneath the glaze. Broad chips belong to geometry instead.
  if (finish === "ceramic") {
    for (let k = 0; k < 26; k++) {
      let x = hash(k, 71) * size,
        y = hash(k, 72) * size;
      const direction = hash(k, 73) * 6.28;
      for (let branch = 0; branch < 2; branch++) {
        const path = new Path2D();
        path.moveTo(x, y);
        let bx = x,
          by = y;
        for (let j = 0; j < 6; j++) {
          const a =
            direction + branch * 0.9 + (hash(k * 7 + j, 74) - 0.5) * 1.2;
          bx += Math.cos(a) * (5 + hash(k * 7 + j, 75) * 13);
          by += Math.sin(a) * (5 + hash(k * 7 + j, 76) * 13);
          path.lineTo(bx, by);
        }
        ctx.strokeStyle = "rgba(92,63,35,.22)";
        ctx.lineWidth = 0.6;
        ctx.stroke(path);
        bumpCtx.strokeStyle = "rgba(40,40,40,.4)";
        bumpCtx.lineWidth = 0.7;
        bumpCtx.stroke(path);
      }
    }
  }
  // Sparse directional abrasion belongs to manufactured surfaces, not to every object.
  if (finish === "steel" || finish === "copper") {
    for (let i = 0; i < 110; i++) {
      const x = hash(i, 2) * size,
        y = hash(i, 5) * size,
        len = 2 + hash(i, 8) * 36;
      ctx.strokeStyle = `rgba(205,198,169,${0.06 + hash(i, 3) * 0.15})`;
      ctx.lineWidth = 0.35 + hash(i, 1) * 0.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + len, y + hash(i, 9) * 2);
      ctx.stroke();
      bumpCtx.strokeStyle = "rgba(50,50,50,.35)";
      bumpCtx.lineWidth = 0.5;
      bumpCtx.beginPath();
      bumpCtx.moveTo(x, y);
      bumpCtx.lineTo(x + len, y);
      bumpCtx.stroke();
    }
  }
  const textures = canvases.map((c) => {
    const tex = new T.CanvasTexture(c);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = 4;
    return tex;
  });
  textures[0].colorSpace = T.SRGBColorSpace;
  const metal = finish === "copper" ? 0.88 : finish === "steel" ? 0.78 : 0;
  const m = new T.MeshPhysicalMaterial({
    map: textures[0],
    roughnessMap: textures[1],
    bumpMap: textures[2],
    bumpScale: finish === "stone" ? 0.032 : finish === "skin" ? 0.012 : 0.017,
    roughness: 1,
    metalness: metal,
    vertexColors: true,
    envMapIntensity: finish === "copper" ? 1.3 : 0.8,
    clearcoat: finish === "ceramic" ? 0.16 : 0,
    clearcoatRoughness: 0.5,
  });
  return m;
}
