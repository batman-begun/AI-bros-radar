import { chromium } from "@playwright/test";
import { createServer } from "vite";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const server = await createServer({
  server: { port: 5177, strictPort: true, host: "127.0.0.1" },
});
await server.listen();
const browser = await chromium.launch({
  channel: process.env.NEPGAP_BROWSER || "chromium",
});
const dir = "verification/captures";
try {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    recordVideo: { dir: `${dir}/raw`, size: { width: 390, height: 844 } },
  });
  const p = await ctx.newPage();
  await p.goto("http://127.0.0.1:5177");
  await p.waitForFunction(() => !!window.nepGap);
  await p.waitForTimeout(400);
  await p.locator("#timeline").scrollIntoViewIfNeeded();
  // One trusted mouse drag goes forward, reverses while held and releases. No cuts.
  const r = await p.locator("#timeline").boundingBox(),
    y = r.y + r.height / 2;
  await p.mouse.move(r.x + r.width * 0.34, y);
  await p.mouse.down();
  for (let i = 0; i <= 32; i++) {
    await p.mouse.move(r.x + r.width * (0.34 + (i / 32) * 0.55), y);
    await p.waitForTimeout(25);
  }
  for (let i = 0; i <= 24; i++) {
    await p.mouse.move(r.x + r.width * (0.89 - (i / 24) * 0.42), y);
    await p.waitForTimeout(25);
  }
  await p.mouse.up();
  await p.waitForTimeout(350);
  // Background orbit, then return to the calibrated portrait camera.
  await p.mouse.move(55, 270);
  await p.mouse.down();
  await p.mouse.move(135, 315, { steps: 22 });
  await p.mouse.up();
  await p.waitForTimeout(350);
  await p.locator(".reset").click();
  await p.waitForTimeout(400);
  const path = await p.video().path();
  await ctx.close();
  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-i",
      path,
      "-an",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "25",
      `${dir}/gesture.mp4`,
    ],
    { stdio: "ignore" },
  );
  fs.rmSync(`${dir}/raw`, { recursive: true, force: true });
} finally {
  await browser.close();
  await server.close();
}
