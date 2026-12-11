import { chromium } from "@playwright/test";
import { preview } from "vite";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { collectRuns, runPath } from "../scripts/discovery.mjs";
import { loadReports } from "../scripts/reports.mjs";

const entries = JSON.parse(
  fs.readFileSync("content/entries.json", "utf8"),
);
const archive = loadReports();
const runs = collectRuns(entries, archive.reports);
const captures = process.argv.includes("--capture");
const out = "verification/captures/archive";
const server = await preview({
  preview: { port: 5182, strictPort: true, host: "127.0.0.1" },
});
const base = "http://127.0.0.1:5182";
const browser = await chromium.launch({
  channel: process.env.NEPGAP_BROWSER || "chromium",
});
const results = [],
  errors = [],
  requests = [];
async function check(name, fn) {
  await fn();
  results.push(name);
  console.log("PASS", name);
}
async function screenshot(page, name) {
  if (captures) {
    await page.evaluate(() => {
      document.activeElement?.blur?.();
      window.scrollTo(0, 0);
    });
    await page.screenshot({
      path: `${out}/${name}.png`,
      fullPage: !name.startsWith("run-"),
    });
  }
}
try {
  if (captures) fs.mkdirSync(out, { recursive: true });
  await check(
    "no JavaScript: complete discovery, run pages and dated article history remain readable",
    async () => {
      const context = await browser.newContext({
        javaScriptEnabled: false,
        viewport: { width: 390, height: 844 },
      });
      const p = await context.newPage();
      await p.goto(`${base}/tra-cuu/?q=nonexistent&run=unknown`);
      assert.equal(
        await p.locator("[data-finding]:visible").count(),
        entries.length,
      );
      assert.equal(await p.locator("#research-search").isVisible(), false);
      for (const run of runs) {
        assert.equal((await p.goto(`${base}${runPath(run)}`)).status(), 200);
        assert.equal(
          await p.locator(".finding-card").count(),
          run.findings.length,
        );
        assert.equal(await p.locator("script").count(), 0);
        assert.equal(await p.locator(".report-text").textContent(), run.text);
        const entry = run.findings[0];
        if (!entry) continue;
        await p
          .locator(`.finding-card h2 a[href="/bai/${entry.slug}/"]`)
          .click();
        assert.equal(
          await p.locator(".update-history li").count(),
          entry.updates.length,
        );
        await p.locator(`.radar-history a[href="${runPath(run)}"]`).click();
        assert.equal(new URL(p.url()).pathname, runPath(run));
      }
      await context.close();
    },
  );
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1440, height: 1000 },
  ]) {
    const label = viewport.width === 390 ? "mobile" : "desktop";
    const context = await browser.newContext({
      viewport,
      reducedMotion: "reduce",
    });
    const p = await context.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => requests.push(r.url()));
    await p.goto(`${base}/tra-cuu/`);
    await p.locator("#research-search").waitFor({ state: "visible" });
    await check(
      `${label}: labelled keyboard search, unaccented query, share URL and empty/reset states`,
      async () => {
        assert.equal(
          await p.locator("[data-finding]:visible").count(),
          entries.length,
        );
        await screenshot(p, `library-${label}`);
        const q = p.getByLabel("Từ khóa", { exact: true });
        await q.fill("CHAM CACH");
        await q.press("Enter");
        assert.equal(await p.locator("[data-finding]:visible").count(), 1);
        assert.equal(
          await p
            .locator("[data-finding]:visible")
            .getAttribute("data-finding"),
          "cham-hai-luot-chay",
        );
        assert.equal(new URL(p.url()).searchParams.get("q"), "CHAM CACH");
        await p.reload();
        await p.locator("#research-search").waitFor({ state: "visible" });
        assert.equal(await q.inputValue(), "CHAM CACH");
        assert.equal(await p.locator("[data-finding]:visible").count(), 1);
        await q.fill("<script>nonexistent</script>");
        await q.press("Enter");
        assert.ok(await p.locator("#search-empty").isVisible());
        assert.equal(await p.locator("[data-finding]:visible").count(), 0);
        await p.getByRole("button", { name: "Xóa bộ lọc" }).click();
        assert.equal(
          await p.locator("[data-finding]:visible").count(),
          entries.length,
        );
        assert.equal(new URL(p.url()).search, "");
        assert.ok(await q.evaluate((el) => document.activeElement === el));
      },
    );
    await check(
      `${label}: filters distinguish verified runs and unknown research; native Back/Forward restores both`,
      async () => {
        const filter = p.getByLabel("Lượt Radar", { exact: true });
        const run = runs.find((r) => r.findings.length);
        await filter.selectOption(run.id);
        await p.getByRole("button", { name: "Tìm tài liệu" }).click();
        assert.equal(
          await p.locator("[data-finding]:visible").count(),
          run.findings.length,
        );
        await screenshot(p, `filtered-${label}`);
        await filter.selectOption("unknown");
        await p.getByRole("button", { name: "Tìm tài liệu" }).click();
        assert.equal(
          await p.locator("[data-finding]:visible").count(),
          entries.filter((e) => !e.radarRuns?.length).length,
        );
        await p.goBack();
        assert.equal(await filter.inputValue(), run.id);
        assert.equal(
          await p.locator("[data-finding]:visible").count(),
          run.findings.length,
        );
        await p.goForward();
        assert.equal(await filter.inputValue(), "unknown");
        await p.locator("[data-finding]:visible h2 a").first().click();
        assert.ok(await p.locator(".update-history").isVisible());
        await p.goBack();
        await p.locator("#research-search").waitFor({ state: "visible" });
        assert.equal(await filter.inputValue(), "unknown");
        assert.equal(
          await p.locator("[data-finding]:visible").count(),
          entries.filter((e) => !e.radarRuns?.length).length,
        );
      },
    );
    await check(
      `${label}: run deep link, article history and narrow layout`,
      async () => {
        await p.goto(`${base}/tra-cuu/?q=time%20base&run=not-a-run`);
        await p.locator("#research-search").waitFor({ state: "visible" });
        assert.equal(await p.locator("[name=run]").inputValue(), "");
        assert.equal(
          await p
            .locator("[data-finding]:visible")
            .getAttribute("data-finding"),
          "ffmpeg-concat-hop-dong-stream",
        );
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        await p.goto(`${base}${runPath(runs.find((r) => r.findings.length))}`);
        await screenshot(p, `run-${label}`);
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        if (captures) {
          await p.locator("#report-source").evaluate((el) => el.scrollIntoView({ block: "start" }));
          await p.screenshot({ path: `${out}/source-${label}.png` });
        }
        await p.locator(".finding-card h2 a").first().click();
        await p.locator(".update-history").scrollIntoViewIfNeeded();
        await screenshot(p, `history-${label}`);
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      },
    );
    await check(
      `${label}: full-report search includes an uncurated run and keeps both October runs distinct`,
      async () => {
        const oldest = runs.find(
          (r) => r.title === "TOPGIT_2026-10-31_2203_ICT",
        );
        const second = runs.find(
          (r) => r.title === "TOPGIT_2026-10-31_2213_ICT",
        );
        assert.notEqual(runPath(oldest), runPath(second));
        await p.goto(`${base}/tra-cuu/?q=Hanzi%20Writer`);
        await p.locator("#research-search").waitFor({ state: "visible" });
        assert.ok((await p.locator("[data-report]:visible").count()) > 0);
        assert.equal(await p.locator("[data-finding]:visible").count(), 0);
        assert.ok(await p.locator("#findings-empty").isVisible());
        assert.equal(await p.locator("#search-empty").isVisible(), false);
        await p.goto(`${base}/tra-cuu/?run=${encodeURIComponent(second.id)}`);
        await p.locator("#research-search").waitFor({ state: "visible" });
        assert.equal(await p.locator("[data-report]:visible").count(), 1);
        assert.equal(await p.locator("[data-finding]:visible").count(), 0);
        await p.locator("[data-report]:visible h3 a").click();
        assert.equal(
          await p.locator(".report-text").textContent(),
          second.text,
        );
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        await p.goBack();
        await p.locator("#research-search").waitFor({ state: "visible" });
        assert.equal(await p.locator("[name=run]").inputValue(), second.id);
      },
    );
    await context.close();
  }
  await check(
    "discovery requests no scene, remote assets or backend; no browser exceptions",
    async () => {
      assert.deepEqual(errors, []);
      assert.equal(requests.filter((url) => !url.startsWith(base)).length, 0);
      assert.equal(
        requests.filter((url) => /\/assets\/scene-/.test(url)).length,
        0,
      );
    },
  );
  const sources = [
    "content/entries.json",
    "content/radar-reports.json",
    ...archive.reports.map((r) => r.file),
    "content/exploration.json",
    "scripts/pages.mjs",
    "scripts/editorial.mjs",
    "scripts/discovery.mjs",
    "scripts/reports.mjs",
    "src/style.css",
    "src/research.ts",
    "src/discovery.ts",
    "src/discovery-model.ts",
    "vite.config.ts",
  ];
  const report = {
    browser: browser.version(),
    node: process.version,
    platform: `${process.platform}/${process.arch}`,
    baseRevision: execFileSync("git", ["rev-parse", "HEAD"], {
      encoding: "utf8",
    }).trim(),
    sourceSha256: createHash("sha256")
      .update(
        sources.map((f) => `${f}\n${fs.readFileSync(f, "utf8")}`).join("\n"),
      )
      .digest("hex"),
    sources,
    viewports: [
      [390, 844],
      [1440, 1000],
    ],
    errors,
    results,
  };
  fs.writeFileSync(
    "verification/captures/archive-results.json",
    JSON.stringify(report, null, 2) + "\n",
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
