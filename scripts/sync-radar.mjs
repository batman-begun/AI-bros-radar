import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

export const folderId = "1QZSEvM8eyTWkSH6MdpnFUQIc8iGPaBpx";
export const hash = (body) => createHash("sha256").update(body).digest("hex");
const decode = (text) =>
  text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

// Read public listing metadata, never execute scripts embedded in a Drive page.
export function listingItems(html) {
  const items = new Map();
  for (const match of html.matchAll(
    /<[^>]*\bdata-id="([^"]+)"[^>]*\bdata-tooltip="([^"]+)"[^>]*>/g,
  )) {
    const label = decode(match[2]);
    const kind = label.endsWith(" Shared folder") ? "folder" : "document";
    const title = label.replace(
      / (?:Shared folder|Google Docs|Unknown|Markdown)$/,
      "",
    );
    items.set(match[1], { driveId: match[1], title, kind });
  }
  if (!items.size || items.size >= 50)
    throw Error(
      "Drive listing empty, changed, or needs pagination; cannot certify completeness",
    );
  return [...items.values()].sort((a, b) => a.driveId.localeCompare(b.driveId));
}

export function reportIdentity(item) {
  const match = /^TOPGIT_(\d{4}-\d{2}-\d{2})_(\d{2})(\d{2})_ICT$/.exec(
    item.title,
  );
  if (!match) return null;
  const [, date, hour, minute] = match;
  // These seven IDs come from the reconciled G1 map. No ID is inferred for later reports.
  const indexed = new Map([
    ["2026-10-31_2203", "20261031-2203"],
    ["2026-10-31_2213", "20261031-2213"],
    ["2026-11-01_0328", "20261101"],
    ["2026-11-02_0327", "20261102"],
    ["2026-11-03_0330", "20261103"],
    ["2026-11-04_0335", "20261104"],
    ["2026-11-05_0028", "20261105"],
  ]);
  const alias = indexed.get(`${date}_${hour}${minute}`);
  return {
    id: alias ? `TOPGIT_RADAR:report-${alias}` : `drive:${item.driveId}`,
    sourceId: `drive:${item.driveId}`,
    driveId: item.driveId,
    title: item.title,
    date,
    localTime: `${date}T${hour}:${minute}`,
    timeZone: "Asia/Ho_Chi_Minh",
    url: `https://docs.google.com/document/d/${item.driveId}/edit`,
    exportUrl: `https://docs.google.com/document/d/${item.driveId}/export?format=txt`,
    file: `content/reports/${item.title}.txt`,
  };
}

async function read(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw Error(`HTTP ${response.status}: ${url}`);
  return Buffer.from(await response.arrayBuffer());
}
const save = (file, value) => {
  const bytes = Buffer.isBuffer(value)
    ? value
    : Buffer.from(JSON.stringify(value, null, 2) + "\n");
  if (fs.existsSync(file) && fs.readFileSync(file).equals(bytes)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, bytes);
};

export async function syncRadar() {
  const now = new Date().toISOString();
  const file = "content/radar-reports.json";
  const previous = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : null;
  const items = [],
    visited = new Set(),
    pending = [folderId];
  while (pending.length) {
    const parentId = pending.shift();
    if (visited.has(parentId)) continue;
    visited.add(parentId);
    const body = await read(
      `https://drive.google.com/drive/folders/${parentId}`,
    );
    const listing = listingItems(body.toString("utf8"));
    for (const item of listing) {
      items.push({ ...item, parentId });
      if (item.kind === "folder") pending.push(item.driveId);
    }
  }
  items.sort(
    (a, b) =>
      a.parentId.localeCompare(b.parentId) ||
      a.driveId.localeCompare(b.driveId),
  );
  const candidates = items.filter(
    (item) => item.kind === "document" && reportIdentity(item),
  );
  if (!candidates.length) throw Error("No Radar reports found");
  const reports = [];
  const payloads = [];
  for (const item of candidates) {
    const identity = reportIdentity(item);
    const bytes = await read(identity.exportUrl);
    const text = bytes.toString("utf8").replace(/^\uFEFF/, "");
    if (!/^TOPGIT/.test(text) || !text.includes(identity.date))
      throw Error(`Unexpected report export: ${item.title}`);
    const timestampOriginal = text
      .split(/\r?\n/)
      .slice(0, 8)
      .find((line) => line.includes(identity.date) && /\d{2}:\d{2}/.test(line));
    if (!timestampOriginal)
      throw Error(`Missing report timestamp: ${item.title}`);
    const sha256 = hash(bytes);
    const old = previous?.reports.find(
      (report) =>
        report.sourceId === identity.sourceId && report.sha256 === sha256,
    );
    reports.push({
      ...identity,
      timestampOriginal,
      sha256,
      bytes: bytes.length,
      retrievedAt: old?.retrievedAt ?? now,
      access: "public-export",
    });
    payloads.push([identity.file, bytes]);
    console.log("READ", item.title, bytes.length, sha256);
  }
  reports.sort(
    (a, b) =>
      a.localTime.localeCompare(b.localTime) || a.id.localeCompare(b.id),
  );
  const inventorySha256 = hash(JSON.stringify(items));
  const oldInventory = previous?.inventorySha256 === inventorySha256;
  const manifest = {
    schemaVersion: 1,
    folderId,
    folderUrl: `https://drive.google.com/drive/folders/${folderId}`,
    inventoryCheckedAt: oldInventory ? previous.inventoryCheckedAt : now,
    inventorySha256,
    foldersScanned: visited.size,
    reports,
  };
  for (const [file, bytes] of payloads) save(file, bytes);
  save(file, manifest);
  save("workspace/research/2026-12-10/drive-inventory.json", {
    folderId,
    checkedAt: manifest.inventoryCheckedAt,
    inventorySha256,
    items: items.map((item) => ({
      ...item,
      disposition: reportIdentity(item)
        ? "research-report"
        : "supporting-index-state-or-uat",
    })),
  });
  console.log(
    `Imported ${reports.length} complete reports; scanned ${visited.size} folders and ${items.length} entries.`,
  );
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await syncRadar();
