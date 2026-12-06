import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { materialFields } from "../src/surfaces.ts";
import { buildDiorama } from "../src/diorama.ts";

test("glaze fields are deterministic and never wrap bright colour into black", () => {
  const a = materialFields("ceramic", 192),
    b = materialFields("ceramic", 192);
  assert.deepEqual(a, b);
  const values = Array.from(a.albedo).filter((_, i) => i % 4 !== 3);
  assert.ok(
    Math.min(...values) > 70,
    "bright glaze must not overflow an 8-bit channel",
  );
  assert.ok(Math.max(...values) > 240);
  assert.notDeepEqual(
    a.roughness,
    a.height,
    "roughness is not a copied height map",
  );
});
test("porous mineral and oxidized metal have distinct surface distributions", () => {
  const copper = materialFields("copper", 128),
    stone = materialFields("stone", 128);
  assert.notDeepEqual(copper.albedo, stone.albedo);
  const avg = (a: Uint8Array) =>
    Array.from(a)
      .filter((_, i) => i % 4 === 1)
      .reduce((s, v) => s + v, 0) /
    (a.length / 4);
  assert.ok(avg(stone.roughness) > avg(copper.roughness) + 35);
});
test("receiver interior normals face the aperture and actual moving meshes retrace", () => {
  const root = new T.Group(),
    d = buildDiorama(root);
  for (const p of d.petals) {
    const g = (p.children[0] as T.Mesh).geometry;
    // A middle ring vertex on the inner surface must point into the bowl, not through its back.
    const i = 24 * 89 + 44,
      pos = new T.Vector3().fromBufferAttribute(g.attributes.position, i);
    const expected = new T.Vector3(-0.92 * pos.x, -0.92 * pos.y, 1).normalize();
    const n = new T.Vector3().fromBufferAttribute(g.attributes.normal, i);
    assert.ok(n.dot(expected) > 0.97, "receiver interior is back-facing");
  }
  const state = (t: number) => ({
    t,
    fold: t,
    plates: [t, t, t],
    stool: t * 0.14,
    imp: t * -0.08,
    dent: t,
  });
  const pose = () =>
    d.moving.map((o) => [
      ...o.position.toArray(),
      ...o.quaternion.toArray(),
      ...o.scale.toArray(),
    ]);
  d.animate(state(0.6));
  const before = pose();
  d.animate(state(0.95));
  d.animate(state(0.6));
  assert.deepEqual(pose(), before);
  root.traverse((o) => {
    if (o instanceof T.Mesh) {
      for (const v of o.geometry.attributes.position.array)
        assert.ok(Number.isFinite(v));
    }
  });
});
