import { chromium } from "@playwright/test";
import { preview } from "vite";
import fs from "node:fs";
import assert from "node:assert/strict";
const atlas = JSON.parse(fs.readFileSync("content/exploration.json", "utf8"));
const entries = JSON.parse(fs.readFileSync("content/entries.json", "utf8"));
const demos = JSON.parse(fs.readFileSync("content/demo-findings.json", "utf8"));
const server = await preview({
  preview: { port: 5179, strictPort: true, host: "127.0.0.1" },
});
const base = "http://127.0.0.1:5179";
const browser = await chromium.launch({
  channel: process.env.NEPGAP_BROWSER || "chromium",
});
const results = [],
  errors = [],
  network = [];
async function check(name, fn) {
  await fn();
  results.push(name);
  console.log("PASS", name);
}
async function ready(p) {
  p.setDefaultTimeout(120_000);
  await p.locator("#scene").scrollIntoViewIfNeeded();
  await p.waitForFunction(
    () => window.nepGap?.scene.diagnostics().frames > 2,
    null,
    { timeout: 120_000 },
  );
}
async function selected(p, id) {
  await p.waitForFunction((id) => window.nepGap.exploration.focus === id, id);
  // Selection changes immediately; camera projection and reader framing update on render.
  await p.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
}
const nav = (p) => p.evaluate(() => window.nepGap.scene.snapshot());
const selection = (p) =>
  p.evaluate(() => ({
    focus: window.nepGap.exploration.focus,
    journey: window.nepGap.exploration.journey,
  }));
async function point(p, id, journey = null) {
  await p.evaluate(
    ({ id, journey }) => window.nepGap.exploration.select(id, journey),
    { id, journey },
  );
  await selected(p, id);
}
async function position(p, id) {
  const r = await p.locator("#scene").boundingBox(),
    s = await p.evaluate((id) => window.nepGap.scene.project(id), id);
  return { x: r.x + s.x, y: r.y + s.y };
}
try {
  await check(
    "every finding and demo has readable static HTML without JavaScript",
    async () => {
      const ctx = await browser.newContext({ javaScriptEnabled: false });
      const p = await ctx.newPage();
      for (const [prefix, items] of [
        ["bai", entries],
        ["thu-nghiem", demos],
      ])
        for (const e of items) {
          const response = await p.goto(`${base}/${prefix}/${e.slug}/`);
          assert.equal(response.status(), 200);
          assert.ok(await p.locator("h1").isVisible());
          assert.equal(await p.locator("script").count(), 0);
          if (prefix === "thu-nghiem")
            assert.match(await p.locator("article").textContent(), /DEMO/);
        }
      await p.goto(base);
      assert.equal(
        await p.locator("#waypoint-index a").count(),
        atlas.anchors.length,
      );
      assert.equal(
        await p.locator(".text-routes details").count(),
        atlas.journeys.length,
      );
      await ctx.close();
    },
  );
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1440, height: 1000 },
  ]) {
    const label = viewport.width === 390 ? "mobile" : "desktop";
    const ctx = await browser.newContext({
      viewport,
      reducedMotion: "reduce",
      hasTouch: true,
    });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => network.push(r.url()));
    p.on("console", (m) => {
      if (
        m.type() === "error" &&
        /Shader Error|VALIDATE_STATUS|GL_INVALID/.test(m.text())
      )
        errors.push(m.text());
    });
    await p.goto(base);
    await ready(p);
    await check(
      `${label}: guided satellite → nebula → another system, explained links and previous pose`,
      async () => {
        await p.locator("[data-journey=skill]").click();
        await selected(p, "jupiter-skill");
        assert.match(await p.locator("#idea-status").textContent(), /chưa/);
        assert.match(await p.locator("#idea-next").textContent(), /minh họa/);
        await p.locator("#scene").focus();
        await p.keyboard.press("ArrowRight");
        await p.keyboard.press("+");
        const first = await nav(p);
        await p.locator("#next-waypoint").click();
        await selected(p, "nebula-ledger");
        assert.match(await p.locator("#idea-status").textContent(), /DEMO/);
        await p.locator("#next-waypoint").click();
        await selected(p, "saturn-rubric");
        await p.locator("#previous-point").click();
        await selected(p, "nebula-ledger");
        await p.locator("#previous-point").click();
        await selected(p, "jupiter-skill");
        assert.deepEqual(await nav(p), first);
      },
    );
    await check(
      `${label}: media route remains a demo and journeys reuse the same real finding`,
      async () => {
        await p.locator("[data-journey=media]").click();
        await selected(p, "mars-plan");
        assert.match(await p.locator("#idea-status").textContent(), /DEMO/);
        await p.locator("#next-waypoint").click();
        await selected(p, "nebula-contract");
        await p.locator("#next-waypoint").click();
        await selected(p, "saturn-assembly");
        assert.match(await p.locator("#idea-status").textContent(), /DEMO/);
        await p.locator("[data-journey=rubric]").click();
        await selected(p, "saturn-rubric");
        assert.equal(
          await p.locator("#idea-article").getAttribute("href"),
          "/bai/cham-hai-luot-chay/",
        );
      },
    );
    await check(
      `${label}: media documentation journey links both research articles without implying Radar history`,
      async () => {
        await p.locator("[data-journey=media-docs]").click();
        await selected(p, "mars-remotion-composition");
        assert.match(await p.locator("#idea-status").textContent(), /chưa render/);
        assert.equal(
          await p.locator("#idea-article").getAttribute("href"),
          "/bai/remotion-composition-thong-so-canh/",
        );
        await p.locator("#next-waypoint").click();
        await selected(p, "nebula-ffmpeg-streams");
        assert.match(await p.locator("#idea-status").textContent(), /chưa chạy FFmpeg/);
        assert.match(await p.locator("#idea-status").textContent(), /chưa xác minh lịch sử Radar/);
        assert.equal(
          await p.locator("#idea-article").getAttribute("href"),
          "/bai/ffmpeg-concat-hop-dong-stream/",
        );
      },
    );
    await check(
      `${label}: all systems and both nebula anchors support local focus, orbit and bounded zoom`,
      async () => {
        const initial = await p.evaluate(
          () => window.nepGap.scene.diagnostics().cosmos,
        );
        for (const region of atlas.regions) {
          await p.locator("#observatory-home").click();
          await p.locator(`[data-focus=${region.id}]`).click();
          await selected(p, region.id);
          const before = await nav(p);
          await p.locator("#scene").focus();
          await p.keyboard.press("ArrowLeft");
          await p.keyboard.press("-");
          const after = await nav(p);
          assert.deepEqual(after.target, before.target);
          assert.notEqual(after.azimuth, before.azimuth);
          assert.ok(after.distance > before.distance);
        }
        for (const a of atlas.anchors) {
          await point(p, a.id);
          assert.equal((await nav(p)).focus, a.id);
          assert.ok(await p.locator("#idea-title").isVisible());
        }
        assert.deepEqual(
          await p.evaluate(
            () => window.nepGap.scene.diagnostics().cosmos.anchors,
          ),
          initial.anchors,
        );
      },
    );
    await check(
      `${label}: canvas tap selects a moon while drag never selects it`,
      async () => {
        await point(p, "jupiter");
        await p.locator(".sky-view").scrollIntoViewIfNeeded();
        const label = await p
          .locator("[data-focus=jupiter-skill]")
          .boundingBox();
        await p.mouse.move(label.x + 10, label.y + label.height / 2);
        await p.mouse.down();
        await p.mouse.move(label.x + 30, label.y + label.height / 2, {
          steps: 5,
        });
        await p.mouse.up();
        assert.equal((await selection(p)).focus, "jupiter");
        await point(p, "jupiter");
        let hit = await position(p, "jupiter-skill");
        await p.mouse.move(hit.x, hit.y);
        await p.mouse.down();
        await p.mouse.move(hit.x + 50, hit.y + 10, { steps: 8 });
        await p.mouse.up();
        assert.equal((await selection(p)).focus, "jupiter");
        await point(p, "jupiter");
        hit = await position(p, "jupiter-skill");
        await p.mouse.click(hit.x, hit.y);
        await selected(p, "jupiter-skill");
      },
    );
    await check(
      `${label}: selected waypoint stays above the open mobile reading sheet`,
      async () => {
        const q = await position(p, "jupiter-skill"),
          r = await p.locator("#idea-sheet").boundingBox();
        if (viewport.width === 390)
          assert.ok(
            q.y < r.y - 25,
            "reading sheet must not cover the selected satellite",
          );
      },
    );
    await check(
      `${label}: native text scrolling leaves the camera and page position alone`,
      async () => {
        const before = await nav(p),
          sheet = p.locator("#idea-sheet");
        await sheet.locator("summary").click();
        const rect = await sheet.boundingBox();
        // Hover brings the reading surface into view before trusted wheel input.
        // Raw coordinates can target the page behind a partially clipped sheet.
        await sheet.hover({
          position: { x: rect.width / 2, y: rect.height * 0.6 },
        });
        const scrollY = await p.evaluate(() => window.scrollY);
        await p.mouse.wheel(0, 350);
        await p.waitForFunction(
          () => document.querySelector("#idea-sheet").scrollTop > 0,
          null,
          { timeout: 120_000 },
        );
        assert.deepEqual(await nav(p), before);
        assert.equal(await p.evaluate(() => window.scrollY), scrollY);
      },
    );
    await check(
      `${label}: native article Back restores finding, journey, camera and explicit home return`,
      async () => {
        await point(p, "jupiter-skill", "skill");
        await p.locator("#scene").focus();
        await p.keyboard.press("ArrowRight");
        await p.keyboard.press("-");
        const before = await nav(p);
        await p.locator("#idea-article").click();
        assert.ok(p.url().includes("/bai/skill-co-thuc-su-giup-agent/"));
        assert.equal(await p.locator("script").count(), 0);
        await p.goBack();
        await ready(p);
        assert.deepEqual(await selection(p), {
          focus: "jupiter-skill",
          journey: "skill",
        });
        assert.deepEqual(await nav(p), before);
        await p.locator("#observatory-home").click();
        await selected(p, "home");
        assert.equal(await p.locator("#idea-sheet").isVisible(), false);
      },
    );
    await check(
      `${label}: visible labels do not collide or overflow and all anchors have named HTML links`,
      async () => {
        for (const focus of ["home", "saturn", "nebula", "mars-plan"]) {
          await point(p, focus);
          await p.waitForTimeout(100);
          const rects = await p
            .locator("[data-focus]:visible")
            .evaluateAll((es) =>
              es.map((e) => {
                const r = e.getBoundingClientRect(),
                  host = document
                    .querySelector("#scene")
                    .getBoundingClientRect();
                return {
                  x: r.x,
                  y: r.y,
                  w: r.width,
                  h: r.height,
                  inside:
                    r.x >= host.x &&
                    r.right <= host.right &&
                    r.y >= host.y &&
                    r.bottom <= host.bottom,
                };
              }),
            );
          for (let i = 0; i < rects.length; i++) {
            assert.ok(rects[i].inside);
            for (let j = i + 1; j < rects.length; j++) {
              const a = rects[i],
                b = rects[j];
              assert.ok(
                a.x + a.w <= b.x ||
                  b.x + b.w <= a.x ||
                  a.y + a.h <= b.y ||
                  b.y + b.h <= a.y,
              );
            }
          }
        }
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        assert.equal(
          await p.locator("#waypoint-index a").count(),
          atlas.anchors.length,
        );
      },
    );
    await check(
      `${label}: keyboard selection and reduced motion reach destinations without travel`,
      async () => {
        await point(p, "home");
        await p.locator("[data-focus=mars]").focus();
        await p.keyboard.press("Enter");
        await selected(p, "mars");
        assert.equal(
          await p.evaluate(() => window.nepGap.scene.diagnostics().traveling),
          false,
        );
        await p.locator("#scene").focus();
        const before = await nav(p);
        await p.keyboard.press("+");
        assert.ok((await nav(p)).distance < before.distance);
      },
    );
    if (viewport.width === 390)
      await check(
        "trusted touch pinch, single-finger continuation and cancellation never select or scrub",
        async () => {
          await point(p, "jupiter");
          await p.locator(".sky-view").scrollIntoViewIfNeeded();
          const r = await p.locator("#scene").boundingBox();
          const cdp = await ctx.newCDPSession(p);
          const t = (id, x, y) => ({
            id,
            x: r.x + x,
            y: r.y + y,
            radiusX: 2,
            radiusY: 2,
          });
          const before = await nav(p),
            timeline = await p.evaluate(() => window.nepGap.scene.timeline);
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchStart",
            touchPoints: [t(1, 65, 180)],
          });
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchStart",
            touchPoints: [t(1, 65, 180), t(2, 235, 180)],
          });
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [t(1, 45, 180), t(2, 270, 180)],
          });
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchEnd",
            touchPoints: [t(1, 45, 180)],
          });
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [t(1, 55, 190)],
          });
          await cdp.send("Input.dispatchTouchEvent", {
            type: "touchCancel",
            touchPoints: [],
          });
          assert.equal((await selection(p)).focus, "jupiter");
          assert.equal(await p.evaluate(() => window.nepGap.getPointers()), 0);
          assert.equal(
            await p.evaluate(() => window.nepGap.scene.timeline),
            timeline,
          );
          assert.notEqual((await nav(p)).distance, before.distance);
          await cdp.detach();
        },
      );
    await ctx.close();
  }
  await check(
    "animated travel can be interrupted and retargeted without a pose jump; physical timeline is independent",
    async () => {
      const p = await browser.newPage({
        viewport: { width: 390, height: 844 },
      });
      await p.goto(base);
      await ready(p);
      await p.locator("[data-journey=skill]").click();
      await p.waitForTimeout(150);
      const delta = await p.evaluate(() => {
        const scene = window.nepGap.scene;
        const before = scene.snapshot();
        scene.interrupt();
        const after = scene.snapshot();
        scene.setTimeline(0.95);
        const independent = scene.snapshot();
        return {
          difference: Math.hypot(
            ...before.target.map((v, i) => v - after.target[i]),
          ),
          before,
          after,
          independent,
          moving: scene.diagnostics().traveling,
        };
      });
      assert.ok(delta.difference < 0.03);
      assert.equal(delta.moving, false);
      assert.deepEqual(delta.independent, delta.after);
      await point(p, "nebula-ledger", "skill");
      await p.waitForFunction(
        () => !window.nepGap.scene.diagnostics().traveling,
      );
      assert.equal((await nav(p)).focus, "nebula-ledger");
      await p.close();
    },
  );
  await check(
    "shared selection URLs survive reload and context loss retains static discovery",
    async () => {
      const p = await browser.newPage({
        viewport: { width: 390, height: 844 },
        reducedMotion: "reduce",
      });
      await p.goto(`${base}/?point=nebula-contract&journey=media`);
      await ready(p);
      assert.deepEqual(await selection(p), {
        focus: "nebula-contract",
        journey: "media",
      });
      await p.reload();
      await ready(p);
      assert.equal((await selection(p)).focus, "nebula-contract");
      await p.evaluate(() =>
        document
          .querySelector("canvas")
          .dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
      );
      assert.match(await p.locator(".status").textContent(), /tạm dừng/);
      assert.equal(
        await p.locator("#waypoint-index a").count(),
        atlas.anchors.length,
      );
      assert.equal(await p.locator("[data-focus]:visible").count(), 0);
      await p.close();
    },
  );
  await check(
    "prototype has no remote requests or renderer exceptions",
    async () => {
      assert.deepEqual(errors, []);
      assert.equal(network.filter((u) => !u.startsWith(base)).length, 0);
    },
  );
  fs.writeFileSync(
    "verification/captures/journey-results.json",
    JSON.stringify(
      {
        browser: browser.version(),
        viewports: [
          [390, 844],
          [1440, 1000],
        ],
        results,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser.close();
  server.httpServer.close();
}
