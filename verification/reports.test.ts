import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { loadReports } from "../scripts/reports.mjs";
import { collectRuns, runPath, reportTextHTML } from "../scripts/discovery.mjs";
import { listingItems, reportIdentity } from "../scripts/sync-radar.mjs";

const archive = loadReports();
const entries = JSON.parse(fs.readFileSync("content/entries.json", "utf8"));
const inventory = JSON.parse(
  fs.readFileSync("workspace/research/2026-12-10/drive-inventory.json", "utf8"),
);

test("archive covers every research report in the recursive Drive inventory exactly once", () => {
  const items = inventory.items.map(({ disposition, ...item }: any) => item);
  assert.equal(
    createHash("sha256").update(JSON.stringify(items)).digest("hex"),
    archive.inventorySha256,
  );
  const expected = inventory.items
    .filter((i: any) => i.disposition === "research-report")
    .map((i: any) => i.driveId)
    .sort();
  assert.deepEqual(archive.reports.map((r: any) => r.driveId).sort(), expected);
  assert.equal(new Set(expected).size, expected.length);
  assert.equal(
    new Set([
      archive.folderId,
      ...inventory.items
        .filter((i: any) => i.kind === "folder")
        .map((i: any) => i.driveId),
    ]).size,
    archive.foldersScanned,
  );
  assert.ok(
    inventory.items.some(
      (i: any) =>
        i.title.includes("TEST_ONLY") && i.disposition !== "research-report",
    ),
  );
});

test("report bytes retain their source hashes, timestamps and distinct same-day identities", () => {
  for (const report of archive.reports) {
    const bytes = fs.readFileSync(report.file);
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      report.sha256,
    );
    assert.equal(bytes.length, report.bytes);
    assert.ok(report.text.includes(report.timestampOriginal));
    assert.ok(report.timestampOriginal.includes(report.date));
  }
  const october = archive.reports.filter((r: any) => r.date === "2026-10-31");
  assert.equal(october.length, 2);
  assert.equal(new Set(october.map(runPath)).size, 2);
  assert.deepEqual(
    october.map((r: any) => r.localTime),
    ["2026-10-31T22:03", "2026-10-31T22:13"],
  );
  assert.match(
    archive.reports.find((r: any) => r.date === "2026-11-05").timestampOriginal,
    /00:28:50/,
  );
});

test("every report generates a static page even without a curated finding; legacy links stay stable", () => {
  const runs = collectRuns(entries, archive.reports);
  assert.equal(runs.length, archive.reports.length);
  assert.ok(
    runs.some((r: any) => r.findings.length === 0 && r.text.length > 0),
  );
  for (const run of runs) {
    const html = fs.readFileSync(`dist${runPath(run)}index.html`, "utf8");
    assert.match(html, /id="report-source"/);
    assert.doesNotMatch(html, /<script|src="\/src\//);
    assert.ok(html.includes(reportTextHTML(run.text)));
  }
  for (const entry of entries)
    for (const run of entry.radarRuns ?? [])
      assert.ok(
        runs.some(
          (r: any) =>
            r.id === run.id && r.url === run.url && runPath(r) === runPath(run),
        ),
      );
  assert.throws(
    () =>
      collectRuns(
        [
          {
            ...entries[0],
            radarRuns: [{ ...entries[0].radarRuns[0], id: "missing" }],
          },
        ],
        archive.reports,
      ),
    /Unknown archive run/,
  );
});

test("source text is escaped and linked safely; Drive listing drift cannot silently erase the archive", () => {
  const html = reportTextHTML(
    '<script>alert("x")</script> https://example.org/a?b=1&c=2.',
  );
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /href="https:\/\/example.org\/a\?b=1&amp;c=2"/);
  const listing =
    '<div data-id="one" data-tooltip="TOPGIT_2026-11-20_1945_ICT Google Docs"></div>';
  assert.equal(listingItems(listing + listing).length, 1);
  assert.equal(reportIdentity(listingItems(listing)[0]).id, "drive:one");
  assert.equal(
    reportIdentity({ title: "V3_GATE_REPORT_20261105", driveId: "audit" }),
    null,
  );
  assert.throws(() => listingItems("<html>sign in</html>"), /cannot certify/);
});
