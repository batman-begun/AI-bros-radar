import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createGlyphField } from "../src/matrix/glyphField.ts";
import { Morph } from "../src/matrix/motion.ts";
import { validate } from "../scripts/editorial.mjs";
import { physicalState, normalized } from "../src/timeline.ts";

test("stable binary identities and coordinates survive reruns", () => {
  const a = createGlyphField(29, 37, 640),
    b = createGlyphField(29, 37, 640);
  assert.deepEqual(a, b);
  assert.equal(new Set(a.map((g) => g.id)).size, 29 * 37);
  assert.notDeepEqual(a, createGlyphField(29, 37, 641));
});
test("interrupting a morph starts at the current mixture", () => {
  const m = new Morph();
  m.set("ocean", 100);
  const mixture = m.at(700);
  m.set("brain", 700);
  assert.deepEqual(m.at(700), mixture);
  for (const at of [700, 1000, 1400, 2350])
    assert.ok(Math.abs(m.at(at).reduce((a, b) => a + b, 0) - 1) < 1e-10);
  assert.deepEqual(m.at(2500), [0, 0, 1]);
});
test("fold, stool and dent retrace the same states without accumulated error", () => {
  const forward = Array.from({ length: 101 }, (_, i) => physicalState(i / 100));
  for (let i = 100; i >= 0; i--)
    assert.deepEqual(physicalState(i / 100), forward[i]);
  assert.equal(physicalState(0.42).fold, 0);
  assert.equal(physicalState(1).fold, 1);
  assert.equal(normalized(NaN), 0.34);
  assert.equal(normalized(Infinity), 0.34);
  assert.equal(normalized(-1), 0);
  assert.equal(normalized(2), 1);
});
test("editorial entries have stable slugs, primary sources and resolved relations", () => {
  const entries = JSON.parse(fs.readFileSync("content/entries.json", "utf8"));
  const slugs = new Set(entries.map((e: any) => e.slug));
  assert.ok(entries.length >= 2);
  assert.equal(slugs.size, entries.length);
  for (const e of entries) {
    assert.match(e.checked, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(e.claim);
    assert.match(e.status, /chưa/);
    assert.ok(
      e.sources.some((s: any) => s.url.startsWith("https://github.com/")),
    );
    for (const r of e.relations) {
      assert.ok(slugs.has(r.slug));
      assert.ok(r.reason);
    }
  }
});
test("standalone article HTML carries evidence without a scene import", () => {
  for (const {slug} of JSON.parse(fs.readFileSync("content/entries.json", "utf8"))) {
    const html = fs.readFileSync(`bai/${slug}/index.html`, "utf8");
    assert.match(html, /<article/);
    assert.match(html, /Đi về nguồn/);
    assert.match(html, /Cùng một mạch nghiên cứu/);
    assert.doesNotMatch(html, /<script|scene\.ts|clay-study/);
  }
});
test("built artifact contains no private reference, scene media or generation calls", () => {
  function files(dir: string): string[] {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .flatMap((e) =>
        e.isDirectory() ? files(`${dir}/${e.name}`) : [`${dir}/${e.name}`],
      );
  }
  const all = files("dist");
  assert.ok(all.length > 3);
  for (const f of all) {
    assert.doesNotMatch(f, /\.(webp|png|jpg|glb|gltf|mp4|webm|woff2?)$/);
    assert.doesNotMatch(
      fs.readFileSync(f, "utf8"),
      /clay-study|workspace\/reference|api\.openai\.com|replicate\.com/,
    );
  }
  assert.ok(all.includes("dist/licenses/MPL-2.0.txt"));
  assert.ok(all.includes("dist/source/glyphField.ts"));
});

test("invalid editorial graphs are rejected before HTML generation", () => {
  const entries = JSON.parse(fs.readFileSync("content/entries.json", "utf8"));
  assert.throws(() => validate([entries[0], entries[0]]), /Duplicate/);
  const missing = structuredClone(entries);
  missing[0].relations[0].slug = "missing";
  assert.throws(() => validate(missing), /Missing relation/);
});
