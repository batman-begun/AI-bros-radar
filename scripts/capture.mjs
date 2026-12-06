import { chromium } from "@playwright/test";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { createServer } from "vite";
import { createHash } from "node:crypto";
const out = "verification/captures";
fs.mkdirSync(out, { recursive: true });
const server = await createServer({
  server: { port: 5177, strictPort: true, host: "127.0.0.1" },
});
await server.listen();
const browser = await chromium.launch({
  channel: process.env.NEPGAP_BROWSER || "chromium",
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
    deviceScaleFactor: 1,
  });
  await page.goto("http://127.0.0.1:5177/");
  await page.waitForFunction(() => !!window.nepGap);
  await page.waitForTimeout(400);
  const timings = [];
  async function sample(label) {
    const timing = await page.evaluate(
      () =>
        new Promise((resolve) => {
          const samples = [];
          let last = performance.now();
          function tick(now) {
            samples.push(now - last);
            last = now;
            if (samples.length < 90) requestAnimationFrame(tick);
            else {
              samples.sort((a, b) => a - b);
              resolve({
                meanMs: samples.reduce((a, b) => a + b, 0) / 90,
                p50: samples[45],
                p95: samples[85],
              });
            }
          }
          requestAnimationFrame(tick);
        }),
    );
    timings.push({
      label,
      timing,
      diagnostics: await page.evaluate(() => window.nepGap.scene.diagnostics()),
    });
  }
  await sample("mobile 390×844");
  await page.screenshot({ path: `${out}/mobile.png` });
  await page
    .locator("#scene")
    .screenshot({ path: `${out}/chamber-mobile.png` });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(200);
  await sample("desktop 1440×1000");
  await page.screenshot({ path: `${out}/desktop.png` });
  await page.evaluate(() => window.nepGap.scene.zoom(0.72));
  await page.waitForTimeout(200);
  await page
    .locator("#scene")
    .screenshot({ path: `${out}/surface-closeup.png` });
  for (const detail of ["receiver", "terrain"]) {
    await page.evaluate(
      (detail) => window.nepGap.scene.inspect(detail),
      detail,
    );
    await page.waitForTimeout(300);
    const png = await page
      .locator("#scene canvas")
      .evaluate((c) => c.toDataURL());
    fs.writeFileSync(
      `${out}/${detail}-detail.png`,
      Buffer.from(png.split(",")[1], "base64"),
    );
    if (detail === "receiver") {
      await page.evaluate(() => window.nepGap.scene.orbit(80, 0));
      await page.waitForTimeout(300);
      const profile = await page
        .locator("#scene canvas")
        .evaluate((c) => c.toDataURL());
      fs.writeFileSync(
        `${out}/receiver-profile.png`,
        Buffer.from(profile.split(",")[1], "base64"),
      );
      await page.evaluate(() => window.nepGap.scene.reset());
    }
  }
  await page.evaluate(() => window.nepGap.scene.reset());
  await page.setViewportSize({ width: 1080, height: 1920 });
  await page.locator("#scene").evaluate((el) => {
    el.style.width = "1080px";
    el.style.height = "1920px";
  });
  await page.waitForTimeout(500);
  const portrait = await page
    .locator("#scene canvas")
    .evaluate((c) => c.toDataURL());
  fs.writeFileSync(
    `${out}/sample-match.png`,
    Buffer.from(portrait.split(",")[1], "base64"),
  );
  fs.writeFileSync(
    `${out}/capture-info.json`,
    JSON.stringify(
      {
        workingTree: execFileSync("git", ["status", "--porcelain"], {
          encoding: "utf8",
        }).trim()
          ? "dirty (source digest below)"
          : "clean",
        sourceDigest: createHash("sha256")
          .update(
            [
              "src/scene.ts",
              "src/surfaces.ts",
              "src/diorama.ts",
              "src/receiver.ts",
              "src/sculpt.ts",
              "src/cosmos.ts",
              "src/cinematic.ts",
              "src/main.ts",
              "src/timeline.ts",
              "src/style.css",
              "scripts/pages.mjs",
              "content/entries.json",
            ]
              .map((f) => fs.readFileSync(f))
              .join(""),
          )
          .digest("hex"),
        baseRevision: execFileSync("git", ["rev-parse", "HEAD"], {
          encoding: "utf8",
        }).trim(),
        browser: browser.version(),
        timings,
        viewport: [390, 844],
        diagnostics: await page.evaluate(() =>
          window.nepGap.scene.diagnostics(),
        ),
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser.close();
  await server.close();
}
