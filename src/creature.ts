import * as T from "three";
import { MarchingCubes } from "three/addons/objects/MarchingCubes.js";
import { surface } from "./surfaces";

/** Anatomical silhouette: tapered limbs, digitigrade stance and swept ridged horns. */
export function buildImp() {
  const group = new T.Group(),
    skin = surface("#765144", "skin"),
    crease = surface("#372d28", "skin"),
    horn = surface("#9e9478", "horn");
  const iris = new T.MeshPhysicalMaterial({
    color: "#646d52",
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 1,
  });
  const pupil = new T.MeshPhysicalMaterial({
    color: "#090d0b",
    roughness: 0.12,
    clearcoat: 1,
  });
  const volumes: T.Object3D[] = [];
  const capsules: { a: T.Vector3; b: T.Vector3; ra: number; rb: number }[] = [];
  function mesh(g: T.BufferGeometry, m: T.Material) {
    const p = g.attributes.position,
      colors = [];
    for (let i = 0; i < p.count; i++) {
      const n =
        0.91 +
        0.07 *
          Math.sin(p.getX(i) * 19 + p.getY(i) * 7) *
          Math.sin(p.getZ(i) * 23);
      colors.push(n, n * 0.98, n * 0.95);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const o = new T.Mesh(g, m);
    o.castShadow = o.receiveShadow = true;
    group.add(o);
    return o;
  }
  function ell(
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    m: T.Material = skin,
  ) {
    if (m === skin) {
      const volume = new T.Object3D();
      volume.position.set(x, y, z);
      volume.scale.set(sx, sy, sz);
      volumes.push(volume);
      return volume;
    }
    const g = new T.SphereGeometry(1, 40, 28);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const n =
        0.009 *
        Math.sin(p.getX(i) * 13 + p.getY(i) * 11) *
        Math.sin(p.getZ(i) * 19);
      p.setXYZ(
        i,
        p.getX(i) * (1 + n),
        p.getY(i) * (1 + n),
        p.getZ(i) * (1 + n),
      );
    }
    g.computeVertexNormals();
    const o = mesh(g, m);
    o.position.set(x, y, z);
    o.scale.set(sx, sy, sz);
    return o;
  }
  function sweep(
    points: number[][],
    radii: number[],
    m: T.Material = skin,
    flatten = 1,
  ) {
    if (m === skin && radii[0] > 0.04) {
      for (let i = 0; i < points.length - 1; i++) {
        capsules.push({
          a: new T.Vector3(...(points[i] as [number, number, number])),
          b: new T.Vector3(...(points[i + 1] as [number, number, number])),
          ra: radii[Math.round((i / (points.length - 1)) * (radii.length - 1))],
          rb: radii[
            Math.round(((i + 1) / (points.length - 1)) * (radii.length - 1))
          ],
        });
      }
      return new T.Object3D();
    }
    const curve = new T.CatmullRomCurve3(
        points.map((p) => new T.Vector3(...(p as [number, number, number]))),
      ),
      steps = 64,
      sides = 14,
      frames = curve.computeFrenetFrames(steps, false),
      pos = [],
      uv = [],
      idx = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        p = curve.getPointAt(t),
        f = t * (radii.length - 1),
        j = Math.min(radii.length - 2, Math.floor(f)),
        r = T.MathUtils.lerp(radii[j], radii[j + 1], f - j);
      for (let k = 0; k <= sides; k++) {
        const a = (k / sides) * Math.PI * 2,
          wrinkle =
            1 +
            (m === horn ? 0.12 : 0.028) *
              Math.sin(t * 140) *
              Math.sin(Math.PI * t);
        const v = p
          .clone()
          .addScaledVector(frames.normals[i], Math.cos(a) * r * wrinkle)
          .addScaledVector(
            frames.binormals[i],
            Math.sin(a) * r * flatten * wrinkle,
          );
        pos.push(v.x, v.y, v.z);
        uv.push(k / sides, t);
        if (i < steps && k < sides) {
          const a = i * (sides + 1) + k,
            b = a + sides + 1;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return mesh(g, m);
  }
  // Torso, shoulder girdle and long neck overlap beneath the scapula, avoiding a toy belly patch.
  ell(0, 0.68, -0.07, 0.235, 0.37, 0.19);
  ell(0, 0.92, -0.14, 0.31, 0.22, 0.2);
  ell(0, 1.14, -0.04, 0.14, 0.26, 0.13);
  for (const s of [-1, 1]) {
    const shoulder = ell(s * 0.24, 0.97, -0.08, 0.15, 0.19, 0.15);
    shoulder.rotation.z = -s * 0.4;
    sweep(
      [
        [s * 0.18, 0.54, -0.05],
        [s * 0.31, 0.35, 0.04],
        [s * 0.25, 0.17, -0.14],
        [s * 0.28, 0.055, 0.04],
      ],
      [0.145, 0.13, 0.065, 0.075],
    );
    ell(s * 0.28, 0.055, 0.16, 0.11, 0.06, 0.22);
    for (let j = 0; j < 3; j++)
      sweep(
        [
          [s * 0.28 + (j - 1) * 0.075, 0.06, 0.25],
          [s * 0.28 + (j - 1) * 0.08, 0.025, 0.38],
        ],
        [0.035, 0.002],
        horn,
      );
    // Forearms follow an asymmetrical, guarded pose rather than a waving mascot pose.
    const handY = s === 1 ? 0.84 : 0.52,
      handZ = s === 1 ? 0.37 : 0.24;
    sweep(
      [
        [s * 0.29, 0.98, -0.06],
        [s * 0.42, 0.72, 0.05],
        [s * 0.4, handY, handZ],
      ],
      [0.12, 0.083, 0.049],
    );
    ell(s * 0.4, handY, handZ, 0.08, 0.105, 0.052);
    for (let j = 0; j < 4; j++)
      sweep(
        [
          [s * 0.4 + (j - 1.5) * 0.035, handY - 0.03, handZ + 0.02],
          [s * 0.4 + (j - 1.5) * 0.04, handY - 0.15, handZ + 0.07],
          [s * 0.4 + (j - 1.5) * 0.04, handY - 0.18, handZ + 0.025],
        ],
        [0.018, 0.014, 0.004],
      );
  }
  // Narrow cranium with cheek planes, jaw and recessed eyes. Eyes are small and hooded.
  ell(0, 1.35, 0.03, 0.2, 0.29, 0.18);
  ell(0, 1.19, 0.12, 0.155, 0.16, 0.14);
  ell(0, 1.1, 0.16, 0.12, 0.09, 0.09);
  for (const s of [-1, 1]) {
    const cheek = ell(s * 0.145, 1.29, 0.15, 0.075, 0.13, 0.075);
    cheek.rotation.z = -s * 0.3;
    ell(s * 0.102, 1.375, 0.243, 0.067, 0.049, 0.025, crease);
    ell(s * 0.103, 1.376, 0.265, 0.029, 0.018, 0.009, iris);
    ell(s * 0.102, 1.375, 0.275, 0.007, 0.015, 0.004, pupil);
    const brow = ell(s * 0.115, 1.435, 0.19, 0.118, 0.046, 0.07);
    brow.rotation.z = s * 0.19;
    // Membranous pointed ears, with a raised rim following the same profile.
    const shape = new T.Shape();
    shape.moveTo(s * 0.18, 1.46);
    shape.quadraticCurveTo(s * 0.3, 1.56, s * 0.51, 1.62);
    shape.quadraticCurveTo(s * 0.44, 1.35, s * 0.2, 1.3);
    shape.closePath();
    const ear = mesh(
      new T.ExtrudeGeometry(shape, {
        depth: 0.025,
        bevelEnabled: true,
        bevelSize: 0.018,
        bevelThickness: 0.01,
        bevelSegments: 3,
        steps: 1,
      }),
      skin,
    );
    ear.position.z = -0.065;
    sweep(
      [
        [s * 0.2, 1.44, -0.025],
        [s * 0.34, 1.48, -0.035],
        [s * 0.48, 1.6, -0.055],
      ],
      [0.027, 0.024, 0.002],
    );
    sweep(
      [
        [s * 0.16, 1.51, -0.025],
        [s * 0.26, 1.71, -0.1],
        [s * 0.23, 1.91, -0.22],
        [s * 0.12, 2.02, -0.26],
      ],
      [0.092, 0.075, 0.043, 0.002],
      horn,
    );
  }
  ell(0, 1.33, 0.234, 0.049, 0.115, 0.055);
  ell(0, 1.255, 0.269, 0.084, 0.04, 0.047);
  for (const s of [-1, 1])
    ell(s * 0.043, 1.247, 0.327, 0.019, 0.012, 0.008, crease);
  sweep(
    [
      [-0.115, 1.16, 0.247],
      [0, 1.15, 0.282],
      [0.115, 1.16, 0.247],
    ],
    [0.008, 0.01, 0.006],
    crease,
  );
  for (const s of [-1, 1])
    sweep(
      [
        [s * 0.075, 1.16, 0.24],
        [s * 0.068, 1.195, 0.255],
      ],
      [0.018, 0.002],
      horn,
    );
  sweep(
    [
      [0, 0.59, -0.2],
      [-0.26, 0.46, -0.38],
      [-0.44, 0.63, -0.57],
      [-0.36, 0.98, -0.58],
    ],
    [0.065, 0.043, 0.026, 0.002],
  );
  // Subtle dorsal ridges and chest tendons sit in the surface rather than as contrasting badges.
  for (let j = 0; j < 5; j++)
    ell(0, 0.83 + j * 0.08, -0.3 + j * 0.015, 0.025, 0.035, 0.035, crease);
  for (const s of [-1, 1])
    sweep(
      [
        [s * 0.17, 0.89, 0.085],
        [s * 0.075, 0.71, 0.125],
        [s * 0.09, 0.58, 0.115],
      ],
      [0.018, 0.013, 0.003],
    );
  // Smooth union produces one continuous skin envelope, instead of separate sphere joints.
  const inverses = volumes.map((v) => {
    v.updateMatrix();
    return {
      matrix: v.matrix.clone().invert(),
      scale: Math.min(v.scale.x, v.scale.y, v.scale.z),
    };
  });
  const resolution = 64,
    field = new MarchingCubes(resolution, skin, true, false, 50000);
  field.isolation = 0;
  const point = new T.Vector3(),
    local = new T.Vector3(),
    ab = new T.Vector3(),
    pa = new T.Vector3();
  const smoothMin = (a: number, b: number) => {
    const h = Math.max(0.055 - Math.abs(a - b), 0) / 0.055;
    return Math.min(a, b) - h * h * 0.055 * 0.25;
  };
  for (let z = 0; z < resolution; z++)
    for (let y = 0; y < resolution; y++)
      for (let x = 0; x < resolution; x++) {
        point.set(
          ((x / resolution) * 2 - 1) * 1.3,
          ((y / resolution) * 2 - 1) * 1.3 + 0.95,
          ((z / resolution) * 2 - 1) * 1.3,
        );
        let d = 10;
        for (const v of inverses) {
          local.copy(point).applyMatrix4(v.matrix);
          d = smoothMin(d, (local.length() - 1) * v.scale);
        }
        for (const c of capsules) {
          ab.subVectors(c.b, c.a);
          pa.subVectors(point, c.a);
          const t = T.MathUtils.clamp(pa.dot(ab) / ab.lengthSq(), 0, 1);
          d = smoothMin(
            d,
            pa.addScaledVector(ab, -t).length() -
              T.MathUtils.lerp(c.ra, c.rb, t),
          );
        }
        field.field[z * resolution * resolution + y * resolution + x] = -d;
      }
  field.update();
  const body = mesh(field.geometry.clone(), skin);
  body.scale.setScalar(1.3);
  body.position.y = 0.95;
  field.geometry.dispose();
  return group;
}
