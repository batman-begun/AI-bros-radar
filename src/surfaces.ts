import * as T from "three";
import { noise, hash } from "./sculpt";

export type Finish =
  | "glaze"
  | "bisque"
  | "ceramic"
  | "copper"
  | "stone"
  | "rock"
  | "earth"
  | "steel"
  | "skin"
  | "horn"
  | "wood";
const scalarCache = new Map<
  number,
  { low: Float32Array; grain: Float32Array; crack: Float32Array }
>();
function scalarFields(size: number) {
  const cached = scalarCache.get(size);
  if (cached) return cached;
  const fields = {
    low: new Float32Array(size * size),
    grain: new Float32Array(size * size),
    crack: new Float32Array(size * size),
  };
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size,
        n = y * size + x;
      fields.low[n] = noise(u * 8, v * 8);
      fields.grain[n] = noise(u * 170, v * 170);
      const cx = u * 9 + (fields.low[n] - 0.5) * 0.55,
        cy = v * 9 + (noise(u * 9 + 4, v * 9) - 0.5) * 0.55;
      let first = 100,
        second = 100;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const a = Math.floor(cx) + i,
            b = Math.floor(cy) + j;
          const d =
            (a + hash(a, b) - cx) ** 2 + (b + hash(a + 27, b + 31) - cy) ** 2;
          if (d < first) {
            second = first;
            first = d;
          } else if (d < second) second = d;
        }
      fields.crack[n] =
        1 -
        T.MathUtils.smoothstep(
          Math.sqrt(second) - Math.sqrt(first),
          0.012,
          0.045,
        );
    }
  scalarCache.set(size, fields);
  return fields;
}
export function clearSurfaceFieldCache() {
  scalarCache.clear();
}
/** A scalar surface field feeds colour, roughness AND relief; cavities never become highlights. */
export function materialFields(finish: Finish, size: number) {
  const scalar = scalarFields(size);
  const byte = (v: number) => Math.round(T.MathUtils.clamp(v, 0, 1) * 255);
  const albedo = new Uint8Array(size * size * 4);
  const roughness = new Uint8Array(albedo.length),
    height = new Uint8Array(albedo.length);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size;
      const index = y * size + x,
        low = scalar.low[index],
        grain = scalar.grain[index],
        crack = scalar.crack[index];
      const density =
        finish === "stone"
          ? 35
          : finish === "earth"
            ? 47
            : finish === "bisque"
              ? 42
              : 65;
      const px = u * density,
        py = v * density,
        ix = Math.floor(px),
        iy = Math.floor(py);
      const poreD = Math.hypot(
        px - ix - 0.15 - hash(ix, iy) * 0.7,
        py - iy - 0.15 - hash(ix + 91, iy) * 0.7,
      );
      const poreR = 0.035 + hash(ix + 51, iy) ** 3 * 0.16;
      const pore = 1 - T.MathUtils.smoothstep(poreD, poreR * 0.3, poreR);
      let r = 0.9,
        g = 0.87,
        b = 0.8,
        h = 0.5,
        rough = 0.7;
      if (finish === "glaze") {
        const cx = u * 4.7 + (noise(u * 7 + 2, v * 7) - 0.5) * 0.24,
          cy = v * 4.7 + (noise(u * 7, v * 7 + 4) - 0.5) * 0.24;
        let first = 100,
          second = 100;
        for (let j = -1; j <= 1; j++)
          for (let i = -1; i <= 1; i++) {
            const x = Math.floor(cx) + i,
              y = Math.floor(cy) + j;
            const d =
              (x + hash(x + 12, y) - cx) ** 2 + (y + hash(x, y + 81) - cy) ** 2;
            if (d < first) {
              second = first;
              first = d;
            } else if (d < second) second = d;
          }
        const gap = Math.sqrt(second) - Math.sqrt(first),
          fracture = 1 - T.MathUtils.smoothstep(gap, 0.008, 0.035),
          halo = 1 - T.MathUtils.smoothstep(gap, 0.015, 0.12);
        const shade = 0.94 + low * 0.06 - pore * 0.1;
        r = shade * (1 - fracture * 0.17 - halo * 0.045);
        g = shade * (1 - fracture * 0.3 - halo * 0.1);
        b = shade * (1 - fracture * 0.46 - halo * 0.17);
        h =
          0.6 +
          (grain - 0.5) * 0.018 -
          fracture * 0.26 -
          halo * 0.065 -
          pore * 0.1 -
          crack * 0.018;
        rough = 0.25 + low * 0.15 + halo * 0.19 + pore * 0.1;
      } else if (finish === "bisque") {
        const shade = 0.84 + low * 0.14 - pore * 0.16;
        r = shade;
        g = shade * 0.94;
        b = shade * 0.84;
        h = 0.5 + (grain - 0.5) * 0.14 + (low - 0.5) * 0.09 - pore * 0.4;
        rough = 0.86 + low * 0.12;
      } else if (finish === "ceramic") {
        const shade = 0.88 + low * 0.15 - pore * 0.25;
        r = shade * (1 - crack * 0.13);
        g = shade * (1 - crack * 0.3);
        b = shade * (1 - crack * 0.46);
        h = 0.53 + (grain - 0.5) * 0.065 - crack * 0.18 - pore * 0.21;
        rough = 0.41 + low * 0.17 + pore * 0.3 + crack * 0.22;
      } else if (finish === "copper" || finish === "steel") {
        const oxide = T.MathUtils.smoothstep(
          noise(u * 13 + 9, v * 13),
          0.57,
          0.73,
        );
        const abrasion =
          0.5 + 0.5 * Math.sin(v * size * 1.1 + noise(u * 43, v * 4) * 5);
        r = T.MathUtils.lerp(0.97, 0.32, oxide * 0.65);
        g = T.MathUtils.lerp(0.8, 0.63, oxide * 0.65);
        b = T.MathUtils.lerp(0.55, 0.45, oxide * 0.65);
        h = 0.5 + grain * 0.025 + oxide * 0.13 + abrasion * 0.025;
        rough = 0.2 + oxide * 0.66 + abrasion * 0.06;
      } else {
        const rock = finish === "rock",
          earth = finish === "earth";
        const crevice = crack * (rock ? 0.5 : 0.15);
        const shade =
          0.7 + low * 0.3 + (grain - 0.5) * 0.1 - pore * 0.2 - crevice;
        r = shade;
        g = shade * 0.91;
        b = shade * 0.78;
        h =
          0.5 +
          (low - 0.5) * 0.21 +
          (grain - 0.5) * 0.12 -
          pore * 0.32 -
          crack * (rock ? 0.32 : 0.07);
        const striation = earth
          ? Math.pow(
              0.5 + 0.5 * Math.sin(v * 86 + noise(u * 13, v * 8) * 5),
              14,
            )
          : 0;
        r *= 1 - striation * 0.16;
        g *= 1 - striation * 0.18;
        b *= 1 - striation * 0.2;
        h -= striation * 0.14;
        rough = (earth ? 0.86 : 0.68) + low * 0.16 + pore * 0.1;
      }
      const n = (y * size + x) * 4;
      albedo.set([byte(r), byte(g), byte(b), 255], n);
      roughness.set([byte(rough), byte(rough), byte(rough), 255], n);
      height.set([byte(h), byte(h), byte(h), 255], n);
    }
  return { albedo, roughness, height };
}
const maps = new Map<Finish, T.DataTexture[]>();
/** Triplanar sampling uses model-space metres after batching: no stretched UVs on rock or bevels. */
export function surface(color: string, finish: Finish) {
  let textures = maps.get(finish);
  if (!textures) {
    const size = 1024;
    const fields = materialFields(finish, size);
    textures = [fields.albedo, fields.roughness, fields.height].map((data) => {
      const t = new T.DataTexture(data, size, size, T.RGBAFormat);
      t.wrapS = t.wrapT = T.MirroredRepeatWrapping;
      t.magFilter = T.LinearFilter;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.generateMipmaps = true;
      t.anisotropy = 8;
      t.needsUpdate = true;
      return t;
    });
    textures[0].colorSpace = T.SRGBColorSpace;
    maps.set(finish, textures);
  }
  const metal = finish === "copper" || finish === "steel";
  const m = new T.MeshPhysicalMaterial({
    color,
    map: textures[0],
    roughnessMap: textures[1],
    bumpMap: textures[2],
    bumpScale:
      finish === "glaze"
        ? 0.014
        : finish === "bisque"
          ? 0.016
          : finish === "rock"
            ? 0.04
            : finish === "earth"
              ? 0.025
              : finish === "ceramic"
                ? 0.012
                : 0.006,
    roughness: 1,
    metalness: metal ? 0.86 : 0,
    vertexColors: true,
    clearcoat: finish === "glaze" ? 0.45 : finish === "ceramic" ? 0.22 : 0,
    clearcoatRoughness: finish === "glaze" ? 0.25 : 0.36,
    envMapIntensity: metal ? 1.15 : 0.65,
  });
  m.userData.finish = finish;
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      `varying vec3 vCraftPosition; varying vec3 vCraftNormal;\n` +
      shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>\nvCraftPosition=position; vCraftNormal=normal;`,
    );
    shader.fragmentShader =
      `varying vec3 vCraftPosition; varying vec3 vCraftNormal;
vec4 craftSample(sampler2D tex) {
  vec3 w=pow(abs(normalize(vCraftNormal)),vec3(5.0)); w/=w.x+w.y+w.z;
  vec3 p=vCraftPosition*1.35;
  return texture2D(tex,p.zy)*w.x+texture2D(tex,p.xz)*w.y+texture2D(tex,p.xy)*w.z;
}\n` + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <map_fragment>", "diffuseColor *= craftSample(map);")
      .replace(
        "#include <roughnessmap_fragment>",
        "float roughnessFactor=roughness*craftSample(roughnessMap).g;",
      )
      .replace(
        "#include <metalnessmap_fragment>",
        "float metalnessFactor=metalness*(1.-smoothstep(.45,.85,craftSample(roughnessMap).g));",
      )
      .replace(
        "#include <normal_fragment_maps>",
        `float craftHeight=craftSample(bumpMap).r*bumpScale;
vec3 craftSx=dFdx(-vViewPosition),craftSy=dFdy(-vViewPosition);
vec3 craftRx=cross(craftSy,normal),craftRy=cross(normal,craftSx);
float craftDet=dot(craftSx,craftRx)*faceDirection;
normal=normalize(abs(craftDet)*normal-sign(craftDet)*(dFdx(craftHeight)*craftRx+dFdy(craftHeight)*craftRy));`,
      );
  };
  m.customProgramCacheKey = () => "craft-triplanar-v1";
  return m;
}
