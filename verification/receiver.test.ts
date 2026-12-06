import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import {
  buildReceiverSector,
  receiverDepth,
  receiverInner,
  receiverOuter,
  receiverNormal,
  receiverRadius,
  receiverThickness,
} from "../src/receiver.ts";

test("receiver wall keeps real normal thickness even at the steep rim", () => {
  for (let i = 0; i < 80; i++)
    for (const fraction of [0.05, 0.25, 0.7, 1]) {
      const a = (i / 80) * Math.PI * 2,
        r = receiverRadius(a) * fraction;
      const delta = receiverInner(a, r).sub(receiverOuter(a, r));
      assert.ok(delta.length() > 0.16 && delta.length() < 0.27);
      assert.ok(Math.abs(delta.length() - receiverThickness(a, r)) < 1e-10);
      assert.ok(delta.normalize().dot(receiverNormal(a, r)) > 1 - 1e-10);
    }
});
test("receiver has a cupped profile with steeper walls toward its aperture", () => {
  const slope = (r: number) =>
    (receiverDepth(r + 0.001) - receiverDepth(r - 0.001)) / 0.002;
  assert.ok(receiverDepth(1.6) - receiverDepth(0) > 1.2);
  assert.ok(slope(1.5) > slope(0.4) * 4);
  assert.ok(receiverDepth(0.4) - receiverDepth(0) < 0.07);
});
test("each independently hinged receiver sector is a closed, consistently wound solid", () => {
  for (let sector = 0; sector < 3; sector++) {
    const parts = buildReceiverSector(
      (sector * Math.PI * 2) / 3 + 0.0015,
      ((sector + 1) * Math.PI * 2) / 3 - 0.002,
    );
    const vertexIds = new Map<string, number>(),
      edges = new Map<string, number>();
    let volume = 0;
    for (const g of Object.values(parts)) {
      const p = g.attributes.position,
        idx = g.index!;
      const id = (i: number) => {
        const key = [p.getX(i), p.getY(i), p.getZ(i)]
          .map((v) => Math.round(v * 1e5))
          .join(",");
        if (!vertexIds.has(key)) vertexIds.set(key, vertexIds.size);
        return vertexIds.get(key)!;
      };
      for (let k = 0; k < idx.count; k += 3) {
        const ii = [idx.getX(k), idx.getX(k + 1), idx.getX(k + 2)],
          ids = ii.map(id);
        if (new Set(ids).size < 3) continue;
        const [a, b, c] = ii.map((i) =>
          new T.Vector3().fromBufferAttribute(p, i),
        );
        volume += a.dot(b.clone().cross(c)) / 6;
        for (let j = 0; j < 3; j++) {
          const x = ids[j],
            y = ids[(j + 1) % 3],
            key = x < y ? `${x}:${y}` : `${y}:${x}`;
          edges.set(key, (edges.get(key) ?? 0) + 1);
        }
      }
    }
    const bad = [...edges.values()].filter((n) => n !== 2);
    assert.equal(
      bad.length,
      0,
      `sector ${sector} has unclosed/nonmanifold edges`,
    );
    assert.ok(volume > 0.25, `sector ${sector} has reversed surface winding`);
  }
});
