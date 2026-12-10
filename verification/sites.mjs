import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

const root = path.resolve("dist");
const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
    );
const files = walk(root);
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".txt": "text/plain",
  ".json": "application/json",
};
// Test a plain static host: a missing path stays 404, never the SPA's home page.
const server = http.createServer((req, res) => {
  try {
    const pathname = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    let file = path.resolve(root, "." + pathname);
    if (file !== root && !file.startsWith(root + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory())
      file = path.join(file, "index.html");
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404).end();
      return;
    }
    const bytes = fs.readFileSync(file);
    res.writeHead(200, {
      "Content-Type": `${types[path.extname(file)] ?? "application/octet-stream"}; charset=utf-8`,
      "Content-Length": bytes.length,
    });
    res.end(req.method === "HEAD" ? undefined : bytes);
  } catch {
    res.writeHead(400).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const results = [];
async function check(name, fn) {
  await fn();
  results.push(name);
  console.log("PASS", name);
}
const digest = (body) => createHash("sha256").update(body).digest("hex");
try {
  await check(
    "Sites manifest is unprovisioned, requires no database, object storage or secrets",
    async () => {
      const config = JSON.parse(
        fs.readFileSync(".openai/hosting.json", "utf8"),
      );
      assert.equal(config.d1, null);
      assert.equal(config.r2, null);
      assert.ok(
        !config.project_id ||
          (typeof config.project_id === "string" &&
            !/[<>]/.test(config.project_id)),
      );
      assert.ok(
        Object.keys(config).every((key) =>
          ["project_id", "d1", "r2"].includes(key),
        ),
      );
    },
  );
  await check(
    "every generated route and local link resolves on a static host without rewrites",
    async () => {
      const paths = new Set();
      for (const file of files.filter((file) => file.endsWith(".html"))) {
        const route =
          "/" +
          path
            .relative(root, file)
            .split(path.sep)
            .join("/")
            .replace(/index\.html$/, "");
        const response = await fetch(base + route);
        assert.equal(response.status, 200, route);
        const html = await response.text();
        assert.equal(digest(html), digest(fs.readFileSync(file)), route);
        assert.doesNotMatch(html, /<(?:script|link)[^>]+(?:src|href)="\/src\//);
        for (const match of html.matchAll(/(?:href|src)="(\/(?!\/)[^"#]*)/g))
          paths.add(match[1].replaceAll("&amp;", "&"));
      }
      for (const target of paths)
        assert.equal((await fetch(base + target)).status, 200, target);
      assert.equal((await fetch(base + "/not-a-real-route/")).status, 404);
    },
  );
  await check(
    "all JS/CSS chunks and notices have the expected bytes and content type",
    async () => {
      for (const file of files.filter((file) => !file.endsWith(".html"))) {
        const route = "/" + path.relative(root, file).split(path.sep).join("/");
        const response = await fetch(base + route);
        assert.equal(response.status, 200, route);
        assert.ok(
          response.headers
            .get("content-type")
            .startsWith(
              types[path.extname(file)] ?? "application/octet-stream",
            ),
        );
        assert.equal(
          digest(Buffer.from(await response.arrayBuffer())),
          digest(fs.readFileSync(file)),
        );
      }
    },
  );
  fs.writeFileSync(
    "verification/captures/sites-results.json",
    JSON.stringify(
      {
        node: process.version,
        mode: "strict static HTTP, no SPA fallback",
        routes: files.filter((f) => f.endsWith(".html")).length,
        artifactFiles: files.length,
        results,
        platformDeploymentVerified: false,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await new Promise((resolve) => server.close(resolve));
}
