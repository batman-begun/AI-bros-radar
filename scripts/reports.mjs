import fs from "node:fs";
import { createHash } from "node:crypto";

export function loadReports() {
  const manifest = JSON.parse(
    fs.readFileSync("content/radar-reports.json", "utf8"),
  );
  const ids = new Set(),
    sources = new Set(),
    files = new Set();
  for (const report of manifest.reports) {
    if (
      ids.has(report.id) ||
      sources.has(report.sourceId) ||
      files.has(report.file)
    )
      throw Error("Duplicate report identity");
    ids.add(report.id);
    sources.add(report.sourceId);
    files.add(report.file);
    if (
      !/^content\/reports\/TOPGIT_\d{4}-\d{2}-\d{2}_\d{4}_ICT\.txt$/.test(
        report.file,
      )
    )
      throw Error("Invalid report file");
    const bytes = fs.readFileSync(report.file);
    if (
      createHash("sha256").update(bytes).digest("hex") !== report.sha256 ||
      bytes.length !== report.bytes
    )
      throw Error(`Report checksum mismatch: ${report.title}`);
    if (
      report.sourceId !== `drive:${report.driveId}` ||
      report.url !==
        `https://docs.google.com/document/d/${report.driveId}/edit` ||
      !report.localTime.startsWith(report.date + "T") ||
      report.timeZone !== "Asia/Ho_Chi_Minh"
    )
      throw Error("Invalid report provenance");
    report.text = bytes
      .toString("utf8")
      .replace(/^\uFEFF/, "")
      .replace(/\r\n/g, "\n");
  }
  if (!manifest.reports.length) throw Error("Empty report archive");
  return manifest;
}
