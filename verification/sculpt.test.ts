import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { batchStatic } from "../src/sculpt.ts";

test("static batching preserves transformed vertices, material and moving pivots", () => {
  const root = new T.Group(),
    pivot = new T.Group();
  root.add(pivot);
  pivot.position.set(4, 2, -3);
  const material = new T.MeshStandardMaterial();
  for (let i = 0; i < 2; i++) {
    const m = new T.Mesh(new T.BoxGeometry(), material);
    m.position.set(i * 2, i, 0);
    m.rotation.z = i * 0.3;
    m.scale.set(1, 2, 0.5);
    m.castShadow = m.receiveShadow = true;
    pivot.add(m);
  }
  root.updateMatrixWorld(true);
  function worldVertices() {
    const vertices: number[] = [];
    root.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++)
        vertices.push(
          ...new T.Vector3()
            .fromBufferAttribute(p, i)
            .applyMatrix4(o.matrixWorld)
            .toArray(),
        );
      if (g !== o.geometry) g.dispose();
    });
    return vertices;
  }
  const original = worldVertices();
  batchStatic(root); // Never flattens the independently moving child group.
  batchStatic(pivot);
  root.updateMatrixWorld(true);
  const baked = worldVertices();
  assert.equal(pivot.children.length, 1);
  assert.equal((pivot.children[0] as T.Mesh).material, material);
  assert.equal(baked.length, original.length);
  baked.forEach((v, i) => assert.ok(Math.abs(v - original[i]) < 1e-6));
  pivot.rotation.y = 0.7;
  root.updateMatrixWorld(true);
  assert.notDeepEqual(worldVertices(), original);
  pivot.rotation.y = 0;
  root.updateMatrixWorld(true);
  worldVertices().forEach((v, i) =>
    assert.ok(Math.abs(v - original[i]) < 1e-6),
  );
});
