# Observatory rebuild · 2026-12-06 ICT

The owner approved the philosophy of the replacement Nếp Gấp reference and requested a rebuild. The current scene follows that fantasy observatory: fractured concave ceramic around amethyst/copper, inhabited architectural forms, mineral strata, moss, steps and quiet ceramic witnesses in bright light. **Owner visual acceptance remains pending.** Approval of the sample does not imply parity of this implementation. No deployment or release.

## Recovery and source identity

Branch `feature/clay-detector-slice`, [PR #1](https://github.com/batman-begun/AI-bros-radar/pull/1). The previous “Build Mobile Probe Chamber” run ended failed on 2026-12-06 at 11:30:37 UTC with provider error `stream disconnected before completion: An error occurred while processing the request.` There was no active run or pending background task. Its local rebuild edits were preserved, completed and verified here; they had not previously been committed/pushed. The sample's independent `origin/main` update (`08c57e6`) is integrated, resolving its conflict in `workspace/INDEX.md` while retaining implementation evidence.

Captures were generated from the final working source before committing this continuation. `capture-info.json` records base `b1c91b53f6a9086c416b471cd8c45b6e8f340885` and SHA-256 `27b277d9bcc0213dd56e4810732b8070429d1f49e5a3ddf0dfe2f3c8062f5109`. `scripts/capture.mjs` hashes scene.ts, surfaces.ts, diorama.ts, sculpt.ts, cinematic.ts, main.ts, timeline.ts, style.css, pages.mjs and entries.json in that order. The unused historical creature.ts is no longer part of the scene or capture digest.

Environment: macOS 26.6.2 arm64, Node 26.14.0, npm 11.21.3, headless Google Chrome 159.0.8154.59. Page viewports **390×844** and **1440×1000**, DPR 1. These are desktop browser emulations, not physical handset tests. Canvas sizes are 390×490 and 1440×640. The optional Playwright scripts generated and verified the evidence; no T3 preview tab was opened by this continuation.

## Completed implementation

- Replaced the industrial chassis/anatomical imp with the approved observatory composition. The receiver is genuinely concave, with chipped contours and closed radial fracture walls; its three sectors retain independent reversible pivots. The crystal has outward face winding and a closed bottom. Its copper cradle is separate geometry.
- Worn ceramic foundation with a recessed arched entrance, receding ribs, mineral steps, layered earth and peeled lip with exposed pebbles. Moss uses connected terrain geometry, instanced low cushions and blade geometry. Seed stalks, mineral inclusions and ceramic witnesses establish miniature scale.
- Fixed-seed albedo/roughness/bump maps, ceramic crazing, physically distinct copper/crystal/mineral surfaces, code-built reflections, warm key/cool fill, contact occlusion, soft shadow filtering, HDR antialiasing and restrained bloom. Crystal transmission renders at half linear resolution to reduce its extra pass cost.
- Material-based static batching reduces the interrupted build's 493 meshes to **47** while preserving terrain/world placement and moving pivots. Small inclusions use lower detail than large rocks. The unit check verifies baked world vertices, materials and pivot reversal; browser checks compare actual moving poses as well as analytic state.
- Existing trail scrubbing, orbit/zoom, keyboard, reduced motion, portal morph interruption and seeded binary identities remain. Both linked Vietnamese entries remain static standalone HTML with explicit untested evidence status and primary sources.

Every scene asset is generated from repository code. No generated bitmap, reference image, external media, model key, generation endpoint or additional dependency is used in runtime/build. Three.js MIT notices and pinned MPL glyph/morph source/licenses remain distributed.

## Verification

| Command / flow | Result |
| --- | --- |
| `npm ci --offline` | Passed from the local npm cache; 33 packages installed, audit reported 0 vulnerabilities. A fresh machine needs network once to install dependencies. |
| `npm test` | Production HTML generation, TypeScript and Vite build passed; 8 source/content/artifact/geometry tests passed on final source. |
| `NEPGAP_BROWSER=chrome npm run verify:browser` | 10 scenarios passed: direct JS-disabled articles; WebGL unavailable/loss; actual pose and keyboard reversal; native held trail drag; cancellation/synthetic pinch; reduced motion/portal interruption; identical fixed-seed canvas output; native history; no remote requests, JS exceptions or overflow. |
| `NEPGAP_BROWSER=chrome npm run capture` | Renewed mobile, desktop, close-up and final source/timing metadata. |
| `NEPGAP_BROWSER=chrome npm run record` | Renewed uninterrupted video of forward drag, reversal while held, release, orbit and reset. Trusted mouse input; no cuts. |
| `git diff --check` | Passed. |
| Distribution | Artifact tests confirm no reference image, scene media, fonts or generation endpoint in dist; standalone articles have no script or scene import. |

Optional browser commands use installed Chrome here; bundled Chromium can be installed with `npx playwright install chromium`. Video recording requires ffmpeg. Build/runtime need neither a browser binary nor ffmpeg. Vite retains its size advisory: the lazy scene chunk is **617.12 kB raw / 163.96 kB gzip**. Hosted CI and branch protection remain unconfigured; no hosted check result is implied by local passes.

## Captures and performance limits

[Mobile](captures/mobile.png), [desktop](captures/desktop.png), [close-up](captures/surface-closeup.png), [equal-width current/reference comparison](comparison.html), [gesture video](captures/gesture.mp4), [complete metadata](captures/capture-info.json), [browser results](captures/browser-results.json). `mobile-observatory-first.png` preserves the early interrupted rebuild. `realism-comparison.html` now points to preserved industrial/toy captures and is explicitly historical.

90 requestAnimationFrame intervals per viewport after warm-up, reduced motion, final static scene, DPR 1:

| Viewport | Mean interval | p95 |
| --- | --- | --- |
| mobile 390×844 | 16.50 ms | 16.80 ms |
| desktop 1440×1000 | 16.89 ms | 16.70 ms |

Geometry budget: **293,660 triangles in 47 meshes**, including instances. The mobile/desktop static frame submits **878,804 triangles / 157 calls** across transmission, beauty, geometry-buffer and postprocessing. Mesh/submission reductions are measured, not an assertion of handset performance. Frame cadence depends on other machine load; these intervals are not isolated GPU duration or a guaranteed frame rate. Fold motion additionally refreshes shadow maps. Startup still generates procedural maps/geometry on the CPU. Hidden/offscreen rendering pauses and DPR adapts on sustained slow frames.

## Open gates / next

Owner review of this observatory rebuild and any requested art corrections. Physical iOS/Android multitouch, Safari, screen readers, real context restoration, phone startup/memory and sustained high-DPR motion remain untested. No claim of AAA parity. Article experiments remain unrun. Historical ingestion, timeline, search, share previews and RSS follow only after visual acceptance. Production host and publishing approval remain open.
