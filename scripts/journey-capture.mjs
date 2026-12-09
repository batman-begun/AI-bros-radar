import { chromium } from "@playwright/test";
import { preview } from "vite";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const out = "verification/captures/journey";
fs.mkdirSync(out, { recursive: true });
const record = process.argv.includes("--record");
const server = await preview({
  preview: { port: 5181, strictPort: true, host: "127.0.0.1" },
});
const browser = await chromium.launch({
  channel: process.env.NEPGAP_BROWSER || "chromium",
});
const base = "http://127.0.0.1:5181";
async function settle(p) {
  await p.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
}
async function select(p, id, journey = null) {
  await p.evaluate(
    ({ id, journey }) => window.nepGap.exploration.select(id, journey),
    { id, journey },
  );
  await settle(p);
}
async function sample(p, label, orbit = false) {
  const frames = await p.evaluate(
    (orbit) =>
      new Promise((resolve) => {
        const samples = [];
        let last = performance.now(),
          i = 0;
        function tick(now) {
          if (orbit)
            window.nepGap.scene.orbit(
              Math.sin(i * 0.12) * 1.2,
              Math.cos(i * 0.12) * 0.35,
            );
          if (i++ > 30) samples.push(now - last);
          last = now;
          if (samples.length < 180) requestAnimationFrame(tick);
          else {
            samples.sort((a, b) => a - b);
            resolve({
              meanMs: samples.reduce((a, b) => a + b, 0) / samples.length,
              p50: samples[90],
              p95: samples[171],
              samples: samples.length,
            });
          }
        }
        requestAnimationFrame(tick);
      }),
    orbit,
  );
  return {
    label,
    frames,
    diagnostics: await p.evaluate(() => window.nepGap.scene.diagnostics()),
  };
}
const errors = [];
try {
  if (record) {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 1,
      recordVideo: { dir: `${out}/raw`, size: { width: 390, height: 844 } },
    });
    const p = await ctx.newPage();
    const actions = [];
    const start = Date.now();
    const note = (name) =>
      actions.push({ name, elapsedMs: Date.now() - start });
    await p.goto(base);
    await p.waitForFunction(
      () => window.nepGap?.scene.diagnostics().frames > 3,
    );
    await p
      .locator(".sky-view")
      .evaluate((el) => el.scrollIntoView({ block: "start" }));
    note("home ready");
    await p.waitForTimeout(1000);
    await p.locator("[data-journey=skill]").click();
    note("Jupiter satellite");
    await p.waitForFunction(() => !window.nepGap.scene.diagnostics().traveling);
    await p.waitForTimeout(700);
    await p.locator("#next-waypoint").click();
    note("nebula cluster");
    await p.waitForFunction(() => !window.nepGap.scene.diagnostics().traveling);
    await p.waitForTimeout(700);
    // A trusted drag orbits the selected cluster; the sheet remains readable.
    const r = await p.locator("#scene").boundingBox();
    await p.mouse.move(r.x + 60, r.y + 160);
    await p.mouse.down();
    await p.mouse.move(r.x + 120, r.y + 185, { steps: 20 });
    await p.mouse.up();
    note("local orbit");
    await p.waitForTimeout(500);
    await p.locator("#next-waypoint").click();
    note("Saturn satellite");
    await p.waitForFunction(() => !window.nepGap.scene.diagnostics().traveling);
    await p.waitForTimeout(700);
    await p.locator("#previous-point").click();
    note("previous restores cluster");
    await p.waitForTimeout(700);
    await p.locator("#observatory-home").click();
    note("home return");
    await p.waitForFunction(() => !window.nepGap.scene.diagnostics().traveling);
    await p.waitForTimeout(700);
    await p.locator("[data-journey=media]").click();
    note("media demo on Mars");
    await p.waitForFunction(() => !window.nepGap.scene.diagnostics().traveling);
    await p.waitForTimeout(600);
    await p.locator("#next-waypoint").click();
    note("media demo in nebula");
    await p.waitForFunction(() => !window.nepGap.scene.diagnostics().traveling);
    await p.waitForTimeout(600);
    await p.locator("#next-waypoint").click();
    note("media demo on Saturn");
    await p.waitForFunction(() => !window.nepGap.scene.diagnostics().traveling);
    await p.waitForTimeout(600);
    const video = await p.video().path();
    await ctx.close();
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        video,
        "-an",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "25",
        `${out}/cross-region.mp4`,
      ],
      { stdio: "ignore" },
    );
    fs.writeFileSync(
      `${out}/recording.json`,
      JSON.stringify(
        {
          browser: browser.version(),
          viewport: [390, 844],
          continuous: true,
          actions,
        },
        null,
        2,
      ) + "\n",
    );
    fs.rmSync(`${out}/raw`, { recursive: true, force: true });
  } else {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
      deviceScaleFactor: 1,
    });
    p.on("pageerror", (e) => errors.push(e.message));
    const start = Date.now();
    await p.goto(base);
    await p.waitForFunction(
      () => window.nepGap?.scene.diagnostics().frames > 0,
    );
    const startupMs = Date.now() - start;
    const timings = [];
    timings.push(await sample(p, "mobile home sustained"));
    await p
      .locator(".sky-view")
      .evaluate((el) => el.scrollIntoView({ block: "start" }));
    await p.screenshot({ path: `${out}/home-mobile.png` });
    await p.locator("#scene").screenshot({ path: `${out}/home-canvas.png` });
    await p.locator("[data-journey=skill]").click();
    await settle(p);
    await p.screenshot({ path: `${out}/satellite-mobile.png` });
    await p.locator("#idea-sheet summary").click();
    await p.screenshot({ path: `${out}/reading-mobile.png` });
    await p.locator("#idea-sheet summary").click();
    await p.locator("#next-waypoint").click();
    await settle(p);
    await p.screenshot({ path: `${out}/nebula-mobile.png` });
    timings.push(await sample(p, "mobile nebula sustained orbit", true));
    await select(p, "nebula-ledger", "skill");
    await p.locator("#next-waypoint").click();
    await settle(p);
    await p.screenshot({ path: `${out}/saturn-mobile.png` });
    await select(p, "mars-remotion-composition", "media-docs");
    await p.screenshot({ path: `${out}/media-remotion-mobile.png` });
    await p.locator("#next-waypoint").click();
    await settle(p);
    await p.screenshot({ path: `${out}/media-ffmpeg-mobile.png` });
    await p.setViewportSize({ width: 1440, height: 1000 });
    await select(p, "home");
    await p
      .locator(".sky-view")
      .evaluate((el) => el.scrollIntoView({ block: "start" }));
    timings.push(await sample(p, "desktop home sustained"));
    await p.screenshot({ path: `${out}/home-desktop.png` });
    await select(p, "mars-plan", "media");
    await p.screenshot({ path: `${out}/mars-desktop.png` });
    timings.push(await sample(p, "desktop Mars sustained orbit", true));
    await select(p, "nebula-contract", "media");
    await p.screenshot({ path: `${out}/nebula-desktop.png` });
    await select(p, "mars-remotion-composition", "media-docs");
    await p.screenshot({ path: `${out}/media-remotion-desktop.png` });
    await select(p, "nebula-ffmpeg-streams", "media-docs");
    await p.screenshot({ path: `${out}/media-ffmpeg-desktop.png` });
    await select(p, "home");
    await p.setViewportSize({ width: 1080, height: 1920 });
    await p.locator("#scene").evaluate((el) => {
      el.style.width = "1080px";
      el.style.height = "1920px";
    });
    await settle(p);
    const canvas = await p
      .locator("#scene canvas")
      .evaluate((c) => c.toDataURL());
    fs.writeFileSync(
      `${out}/home-portrait.png`,
      Buffer.from(canvas.split(",")[1], "base64"),
    );
    const files = execFileSync(
      "git",
      ["ls-files", "--cached", "--others", "--exclude-standard"],
      { encoding: "utf8" },
    )
      .trim()
      .split("\n")
      .filter(
        (f) =>
          /^(src|content|public)\//.test(f) ||
          [
            "scripts/pages.mjs",
            "scripts/editorial.mjs",
            "vite.config.ts",
            "tsconfig.json",
            "package.json",
            "package-lock.json",
          ].includes(f),
      )
      .sort();
    const hash = createHash("sha256");
    for (const file of files)
      hash.update(file + "\0").update(fs.readFileSync(file));
    fs.writeFileSync(
      `${out}/capture-info.json`,
      JSON.stringify(
        {
          sourceCommit: execFileSync("git", ["rev-parse", "HEAD"], {
            encoding: "utf8",
          }).trim(),
          sourceDigest: hash.digest("hex"),
          sourceFiles: files,
          browser: browser.version(),
          platform: `${process.platform}/${process.arch}`,
          node: process.version,
          viewports: [
            [390, 844],
            [1440, 1000],
            [1080, 1920],
          ],
          startupMs,
          timingMethod:
            "180 rAF intervals after 30 warm-up frames per view; renderer diagnostics recorded separately. Desktop emulation, not physical-device measurements.",
          timings,
          errors,
        },
        null,
        2,
      ) + "\n",
    );
    console.log(
      JSON.stringify({
        startupMs,
        timings: timings.map((t) => ({ label: t.label, ...t.frames })),
        errors,
      }),
    );
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
