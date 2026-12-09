import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { preview } from "vite";
import fs from "node:fs";
const entries = JSON.parse(fs.readFileSync("content/entries.json", "utf8"));
const server = await preview({
  preview: { port: 5178, strictPort: true, host: "127.0.0.1" },
});
const browser = await chromium.launch({
  channel: process.env.NEPGAP_BROWSER || "chromium",
});
const base = "http://127.0.0.1:5178",
  results = [];
async function check(name, fn) {
  await fn();
  results.push(name);
  console.log("PASS", name);
}
async function ready(page) {
  await page.locator("#scene").scrollIntoViewIfNeeded();
  // Allow slow first frames on software-rendered CI before sending input.
  await page.waitForFunction(
    () => window.nepGap?.scene.diagnostics().frames > 2,
    null,
    { timeout: 120_000 },
  );
}
try {
  await check("all direct article URLs work without JavaScript", async () => {
    const ctx = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await ctx.newPage();
    for (const { slug } of entries) {
      const r = await page.goto(`${base}/bai/${slug}/`);
      assert.equal(r.status(), 200);
      assert.ok(await page.locator("h1").isVisible());
      assert.ok(await page.locator(".sources a").count());
      assert.ok(await page.locator(".relation a").isVisible());
      assert.equal(await page.locator("script").count(), 0);
    }
    await ctx.close();
  });
  await check(
    "WebGL unavailable preserves home content and direct articles",
    async () => {
      const ctx = await browser.newContext();
      await ctx.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          if (String(type).includes("webgl")) return null;
          return get.call(this, type, ...args);
        };
      });
      const p = await ctx.newPage();
      await p.goto(base);
      await p.waitForFunction(() =>
        document.querySelector(".status").textContent.includes("chưa mở"),
      );
      assert.equal(await p.locator("article").count(), entries.length);
      assert.ok(await p.locator(".entry-index a").first().isVisible());
      await ctx.close();
    },
  );
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(120_000);
  const network = [];
  p.on("request", (r) => network.push(r.url()));
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (
      m.type() === "error" &&
      /Shader Error|VALIDATE_STATUS|GL_INVALID/i.test(m.text())
    )
      errors.push(m.text());
  });
  await p.goto(base);
  await ready(p);
  await check(
    "mobile scene and keyboard timeline reverse continuously",
    async () => {
      await p.locator("#timeline").focus();
      await p.keyboard.press("End");
      await p.waitForTimeout(100);
      assert.equal(await p.evaluate(() => window.nepGap.scene.timeline), 1);
      await p.keyboard.press("ArrowLeft");
      assert.ok((await p.evaluate(() => window.nepGap.scene.timeline)) < 1);
      const renderAt = (value) =>
        p.evaluate(
          (value) =>
            new Promise((resolve, reject) => {
              const host = document.querySelector("#scene");
              const onFrame = () => {
                clearTimeout(timeout);
                resolve();
              };
              const timeout = setTimeout(() => {
                host.removeEventListener("scene-frame", onFrame);
                reject(
                  new Error("Timeline render did not complete within 120s"),
                );
              }, 120_000);
              host.addEventListener("scene-frame", onFrame, { once: true });
              const slider = document.querySelector("#timeline");
              slider.value = String(value);
              slider.dispatchEvent(new Event("input", { bubbles: true }));
            }),
          value,
        );
      await renderAt(650);
      const forward = await p.evaluate(() => {
        const d = window.nepGap.scene.diagnostics();
        return { state: d.state, pose: d.pose };
      });
      await renderAt(900);
      await renderAt(650);
      assert.deepEqual(
        await p.evaluate(() => {
          const d = window.nepGap.scene.diagnostics();
          return { state: d.state, pose: d.pose };
        }),
        forward,
      );
    },
  );
  await check(
    "native trail drag advances then reverses without releasing",
    async () => {
      const rect = await p.locator("#scene").boundingBox();
      const start = await p.evaluate(() =>
        window.nepGap.scene.projectTrail(0.2),
      );
      await p.mouse.move(rect.x + start.x, rect.y + start.y);
      await p.mouse.down();
      for (const t of [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.7, 0.6]) {
        const pt = await p.evaluate(
          (t) => window.nepGap.scene.projectTrail(t),
          t,
        );
        await p.mouse.move(rect.x + pt.x, rect.y + pt.y);
        await p.waitForTimeout(35);
      }
      await p.mouse.up();
      assert.ok(
        Math.abs((await p.evaluate(() => window.nepGap.scene.timeline)) - 0.6) <
          0.03,
      );
      await p.locator("#timeline").fill("650");
      await p.locator("#timeline").dispatchEvent("input");
    },
  );
  await check(
    "pointer cancellation and two-finger transitions preserve timeline and never navigate",
    async () => {
      const url = p.url();
      await p.evaluate(() => {
        const el = document.querySelector("#scene");
        el.setPointerCapture = () => {};
        el.hasPointerCapture = () => false;
        const send = (type, id, x, y) =>
          el.dispatchEvent(
            new PointerEvent(type, {
              pointerId: id,
              clientX: x,
              clientY: y,
              bubbles: true,
              pointerType: "touch",
            }),
          );
        send("pointerdown", 11, 25, 225);
        send("pointermove", 11, 42, 230);
        send("pointerdown", 12, 170, 225);
        send("pointermove", 12, 205, 225);
        send("pointercancel", 12, 205, 225);
        send("pointermove", 11, 47, 230);
        send("pointercancel", 11, 47, 230);
      });
      assert.equal(await p.evaluate(() => window.nepGap.getPointers()), 0);
      assert.equal(p.url(), url);
      assert.equal(await p.evaluate(() => window.nepGap.scene.timeline), 0.65);
    },
  );
  await check(
    "reduced motion uses explicit end states and portal interruption preserves digit field",
    async () => {
      await p.locator("#replay").click();
      assert.equal(await p.evaluate(() => window.nepGap.scene.timeline), 0);
      await p.locator("[data-shape=ocean]").click();
      await p.waitForTimeout(200);
      await p.locator("[data-shape=brain]").click();
      const d = await p.evaluate(() => window.nepGap.scene.diagnostics());
      assert.ok(Math.abs(d.weights.reduce((a, b) => a + b, 0) - 1) < 1e-9);
      assert.equal(d.seed, 640);
    },
  );
  await check(
    "the fixed-seed scene renders identically across fresh reduced-motion documents",
    async () => {
      const snapshots = [];
      for (let i = 0; i < 2; i++) {
        await p.evaluate(() => sessionStorage.clear());
        // Rebuild the whole scene without leaving another WebGL page rendering.
        await p.goto(base);
        await ready(p);
        snapshots.push(
          await p.locator("canvas").evaluate((el) => el.toDataURL()),
        );
      }
      assert.equal(snapshots[0], snapshots[1]);
    },
  );
  await check("native history restores originating article", async () => {
    await p.goto(`${base}/bai/skill-co-thuc-su-giup-agent/`);
    await p.locator(".relation a").click();
    assert.ok(p.url().includes("cham-hai-luot-chay"));
    await p.goBack();
    assert.ok(p.url().includes("skill-co-thuc-su-giup-agent"));
    assert.equal(await p.locator("script").count(), 0);
  });
  await check("WebGL context loss retains the readable research", async () => {
    await p.goto(base);
    await ready(p);
    await p.evaluate(() =>
      document
        .querySelector("canvas")
        .dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
    );
    assert.ok(
      await p
        .locator(".status")
        .textContent()
        .then((t) => t.includes("tạm dừng")),
    );
    assert.equal(await p.locator("article").count(), entries.length);
  });
  await check(
    "no remote media requests, JS exceptions or mobile overflow",
    async () => {
      assert.equal(network.filter((u) => !u.startsWith(base)).length, 0);
      assert.deepEqual(errors, []);
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    },
  );
  fs.writeFileSync(
    "verification/captures/browser-results.json",
    JSON.stringify(
      { browser: browser.version(), viewport: [390, 844], results },
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
