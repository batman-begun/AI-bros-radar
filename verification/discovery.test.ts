import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { collectRuns, runPath } from "../scripts/discovery.mjs";
import { validate } from "../scripts/editorial.mjs";
import { matchesQuery } from "../src/discovery-model.ts";

const entries = JSON.parse(fs.readFileSync("content/entries.json", "utf8"));

test("Vietnamese search matches composed, decomposed, unaccented and unordered words", () => {
  for (const query of [
    "CÁCH CHẤM",
    "cach cham",
    "cham   cach",
    "ca\u0301ch cha\u0302\u0301m",
  ])
    assert.ok(matchesQuery("Chốt cách chấm trước khi chạy", query));
  assert.ok(matchesQuery("Đi về bằng chứng", "di chung"));
  assert.ok(matchesQuery("anything", "   "));
  assert.ok(!matchesQuery("cách chấm", "cach video"));
});

test("run identity preserves same-day reports and reuses findings across runs", () => {
  const entry = structuredClone(entries[0]);
  const first = {
    ...entry.radarRuns[0],
    id: "TOPGIT_RADAR:report-20261031-2203",
    date: "2026-10-31",
    title: "TOPGIT_2026-10-31_2203_ICT",
  };
  const second = {
    ...first,
    id: "TOPGIT_RADAR:report-20261031-2213",
    title: "TOPGIT_2026-10-31_2213_ICT",
    url: "https://example.org/second",
  };
  entry.radarRuns = [first, second];
  const other = { ...entry, slug: "second-finding", radarRuns: [second] };
  const runs = collectRuns([entry, other]);
  assert.equal(runs.length, 2);
  assert.notEqual(runPath(runs[0]), runPath(runs[1]));
  assert.deepEqual(
    runs.find((r: any) => r.id === second.id).findings.map((e: any) => e.slug),
    [entry.slug, other.slug],
  );
  assert.deepEqual(collectRuns([entry, other]), runs);
});

test("conflicting runs, duplicate occurrences, route collisions and malformed histories fail before generation", () => {
  const first = structuredClone(entries[0]);
  const second = structuredClone(entries[1]);
  second.radarRuns = [{ ...first.radarRuns[0], title: "Conflicting report" }];
  assert.throws(() => collectRuns([first, second]), /Conflicting run/);
  first.radarRuns.push(first.radarRuns[0]);
  assert.throws(() => collectRuns([first]), /Duplicate finding occurrence/);
  first.radarRuns.pop();
  second.radarRuns = [
    { ...first.radarRuns[0], id: first.radarRuns[0].id.toLowerCase() },
  ];
  assert.throws(() => collectRuns([first, second]), /Run route collision/);
  for (const mutate of [
    (e: any) => {
      e.radarRuns[0].date = "2026-02-30";
    },
    (e: any) => {
      e.radarRuns[0].url = "javascript:alert(1)";
    },
    (e: any) => {
      e.updates = [];
    },
    (e: any) => {
      e.updates[1].date = "2026-12-01";
    },
    (e: any) => {
      e.updates[0].date = "2026-13-01";
    },
  ]) {
    const copy = structuredClone(entries);
    mutate(copy[0]);
    assert.throws(() => validate(copy), /Invalid|Missing update/);
  }
});

test("built discovery and run routes contain all real findings and preserve unknown membership", () => {
  const html = fs.readFileSync("dist/tra-cuu/index.html", "utf8");
  for (const entry of entries) {
    assert.ok(html.includes(`href="/bai/${entry.slug}/"`));
    const article = fs.readFileSync(
      `dist/bai/${entry.slug}/index.html`,
      "utf8",
    );
    for (const update of entry.updates)
      assert.ok(article.includes(update.note));
  }
  const runs = collectRuns(entries);
  assert.equal((html.match(/data-finding=/g) ?? []).length, entries.length);
  assert.doesNotMatch(html, /data-finding="demo-/);
  assert.match(html, /Chưa xác minh thuộc lượt Radar nào/);
  for (const run of runs) {
    const page = fs.readFileSync(`dist${runPath(run)}index.html`, "utf8");
    assert.doesNotMatch(page, /<script|scene-/);
    assert.ok(page.includes(run.id));
    for (const entry of entries)
      assert.equal(
        page.includes(`href="/bai/${entry.slug}/"`),
        run.findings.includes(entry),
      );
  }
});
