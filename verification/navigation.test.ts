import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as T from "three";
import { FocusCamera, validView, type Destination } from "../src/navigation.ts";
import { buildCosmos } from "../src/cosmos.ts";
import { validateAtlas } from "../scripts/editorial.mjs";
const load = (name: string) =>
  JSON.parse(fs.readFileSync(`content/${name}.json`, "utf8"));
const atlas = load("exploration"),
  entries = load("entries"),
  demos = load("demo-findings");
const destinations: Record<string, Destination> = {
  home: { target: [0, 5.8, 0], distance: 26, min: 7, max: 43 },
  moon: { target: [2, 9, -1], distance: 4, min: 1.2, max: 12 },
  cloud: { target: [-3, 8, -4], distance: 5, min: 2, max: 12 },
};
const dest = (id: string) => destinations[id];
test("interrupted camera travel preserves the current pose through orbit, zoom and retargeting", () => {
  const camera = new FocusCamera(dest);
  camera.go("moon", 0, false);
  camera.tick(450);
  const before = camera.snapshot();
  camera.interrupt(460);
  assert.deepEqual(camera.snapshot(), before);
  assert.equal(camera.moving, false);
  camera.orbit(0, 0, 450);
  assert.deepEqual(camera.snapshot(), before);
  camera.zoom(0.99, 450);
  assert.ok(Math.abs(camera.current.distance - before.distance * 0.99) < 1e-8);
  const interrupted = camera.snapshot();
  camera.go("cloud", 450, false);
  camera.tick(450);
  assert.deepEqual(camera.current.target, interrupted.target);
  assert.equal(camera.current.distance, interrupted.distance);
  camera.tick(1550);
  assert.deepEqual(camera.current.target, destinations.cloud.target);
  assert.equal(camera.current.distance, 5);
  camera.go("home", 2000, true);
  assert.equal(camera.moving, false);
  assert.equal(camera.current.distance, 26);
});
test("camera restoration validates untrusted state and accepts a mid-travel pose", () => {
  const camera = new FocusCamera(dest);
  camera.go("moon", 0, false);
  camera.tick(300);
  const saved = camera.snapshot();
  camera.go("home", 400, true);
  assert.equal(camera.restore(saved), true);
  assert.deepEqual(camera.snapshot(), saved);
  for (const value of [
    null,
    {},
    { ...saved, focus: "missing" },
    { ...saved, distance: Infinity },
    { ...saved, target: [1, 2] },
    { ...saved, target: [1, NaN, 3] },
    { ...saved, elevation: 20 },
  ])
    assert.equal(validView(value, dest), false);
  camera.go("moon", 500, true);
  camera.zoom(0.0001, 500);
  assert.equal(camera.current.distance, 1.2);
  camera.zoom(1e5, 500);
  assert.equal(camera.current.distance, 12);
});
test("all regions and nebula depth stay in world space while camera and viewport change", () => {
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(33, 1, 0.1, 100),
    cosmos = buildCosmos(world, camera);
  const initial = cosmos.diagnostics();
  camera.position.set(9, 3, 6);
  camera.lookAt(-4, 8, -2);
  camera.updateMatrixWorld(true);
  cosmos.resize(0.46);
  world.updateMatrixWorld(true);
  assert.deepEqual(cosmos.diagnostics().regions, initial.regions);
  assert.deepEqual(cosmos.diagnostics().anchors, initial.anchors);
  assert.equal(Object.keys(initial.regions).length, 4);
  for (const a of atlas.anchors) assert.ok(cosmos.destination(a.id));
  let depth = 0;
  world.traverse((o) => {
    if (
      o instanceof T.Points &&
      o.geometry.attributes.position.count === 1600
    ) {
      o.geometry.computeBoundingBox();
      depth = o.geometry.boundingBox!.max.z - o.geometry.boundingBox!.min.z;
    }
  });
  assert.ok(
    depth > 0.8,
    "nebula must remain a volume when viewed from the side",
  );
});

test("independently rebuilt celestial scenes have byte-identical seeded geometry and textures", () => {
  function buildFingerprint() {
    const world = new T.Scene();
    const camera = new T.PerspectiveCamera(33, 390 / 702, 0.1, 100);
    const cosmos = buildCosmos(world, camera);
    const fingerprint: unknown[] = [];
    world.updateMatrixWorld(true);
    world.traverse((object) => {
      if (object instanceof T.Mesh || object instanceof T.Points) {
        const material = Array.isArray(object.material)
          ? object.material
          : [object.material];
        fingerprint.push({
          kind: object.type,
          position: Array.from(object.geometry.attributes.position.array),
          index: object.geometry.index
            ? Array.from(object.geometry.index.array)
            : null,
          colors: object.geometry.attributes.color
            ? Array.from(object.geometry.attributes.color.array)
            : null,
          world: object.matrixWorld.toArray(),
          maps: material.map((entry) => {
            const map = (entry as T.Material & { map?: T.Texture }).map;
            const image = map?.image as
              | { data?: ArrayLike<number> }
              | undefined;
            return image?.data ? Array.from(image.data) : null;
          }),
        });
      }
    });
    return { diagnostics: cosmos.diagnostics(), fingerprint };
  }
  assert.deepEqual(buildFingerprint(), buildFingerprint());
});
test("journeys reuse findings, retain explicit relation endpoints and isolate demo provenance", () => {
  validateAtlas(atlas, entries, demos);
  const unique = new Set(atlas.anchors.map((a: any) => a.findingId));
  assert.equal(unique.size, entries.length + demos.length);
  assert.ok(
    atlas.journeys.filter((j: any) => j.steps.includes("saturn-rubric"))
      .length >= 2,
  );
  const invalid = structuredClone(atlas);
  invalid.journeys[0].relationships[0] = "contract-assembly";
  assert.throws(() => validateAtlas(invalid, entries, demos), /endpoints/);
  const unmarked = structuredClone(atlas);
  unmarked.relationships[0].demo = false;
  assert.throws(
    () => validateAtlas(unmarked, entries, demos),
    /Demo relationship/,
  );
  const duplicate = structuredClone(atlas);
  duplicate.anchors.push(duplicate.anchors[0]);
  assert.throws(() => validateAtlas(duplicate, entries, demos), /Duplicate/);
  const unsupported = structuredClone(atlas);
  unsupported.relationships[2].from = entries[0].slug;
  unsupported.relationships[2].to = entries[0].slug;
  assert.throws(
    () => validateAtlas(unsupported, entries, demos),
    /Unsupported/,
  );
});
test("generated demo routes remain explicit static demos and every content route is built", () => {
  for (const d of demos) {
    const html = fs.readFileSync(
      `dist/thu-nghiem/${d.slug}/index.html`,
      "utf8",
    );
    assert.match(html, /DEMO/);
    assert.match(html, /Không có nguồn nghiên cứu gốc/);
    assert.doesNotMatch(html, /<script/);
  }
  for (const e of entries)
    assert.ok(fs.existsSync(`dist/bai/${e.slug}/index.html`));
});
