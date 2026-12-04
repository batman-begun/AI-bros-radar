# Semi-real visual revision · 2026-12-05 ICT

The owner rejected the first visual as children's cartoon 3D and requested rendering approaching AAA semi-real game art. This revision changes the renderer, materials and creature construction for another art review. **Visual acceptance and AAA parity are not claimed.** No deployment or release has occurred.

## Reproduction and source identity

Branch `feature/clay-detector-slice`, [PR #1](https://github.com/batman-begun/AI-bros-radar/pull/1). Revision is based on the previous implementation `6ebe51f5a5d0e93fbcc9f1f0241dc3a2aca636a8`. Captures were made before committing this revision; capture-info.json explicitly records the dirty source and its SHA-256. That digest covers scene.ts, surfaces.ts, creature.ts, cinematic.ts, main.ts, timeline.ts, style.css, pages.mjs and entries.json in the order listed in scripts/capture.mjs.

Environment: macOS 26.6.2 arm64, Node 26.14.0, npm 11.21.3, headless Google Chrome 159.0.8154.59. Viewports **390×844** and **1440×1000**, DPR 1. These are desktop-browser viewport emulations, not physical handset tests. The shared T3 browser was used to inspect and show the revised mobile rendering during implementation; it was closed before the final performance capture.

## What changed

- Separate fixed-seed PBR albedo, roughness and micro-bump maps for aged ceramic, oxidized copper, machined steel, mineral slab, skin, horn and wood. Directional abrasion, pores and material-specific reflectance replace shared smooth pastel shading.
- Finer copper windings, ceramic/steel plate assemblies, fasteners, seams, chassis vents and fine bevels replace the rolled toy pedestal and decorative inset spots.
- One smooth-union anatomical skin envelope replaces the disconnected spherical body. Tapered limbs/digits, a narrower face, small eyes, swept striated horns and a guarded stance replace the cute mascot pose.
- Code-built PMREM reflections, warm key/cool rim light, ground-truth ambient occlusion, restrained emissive bloom, 4-sample HDR antialiasing and AgX display conversion. GTAO denoising uses a deterministic replacement for its default unseeded noise.
- Cached shadows update when the physical timeline changes, once before the beauty pass. Desktop AO renders at 72% linear resolution, while the beauty target remains full resolution. Diagnostics now separate scene geometry from submissions across postprocessing passes.

All geometry/maps remain produced from repository code. The Three.js addons are part of the existing MIT dependency; no new dependencies or external visual assets were added. Public licenses and MPL corresponding source remain distributed.

## Verification

| Command / flow | Result |
| --- | --- |
| `npm run build` | Passed HTML generation, TypeScript and Vite after the final sculpt cleanup. |
| `npm test` | 7 passing source/content/artifact tests during this art revision. |
| `NEPGAP_BROWSER=chrome npm run verify:browser` | 10 passing scenarios, including native trail reversal, keyboard, reduced motion, pointer cancellation/synthetic pinch, JS-disabled direct articles, WebGL unavailable/loss, history and identical fixed-seed render output. See browser-results.json. |
| `NEPGAP_BROWSER=chrome npm run capture` | Updated mobile, desktop, close-up and timing/source metadata after the final sculpt cleanup. |
| `NEPGAP_BROWSER=chrome npm run record` | Updated uninterrupted video: scrub forward, reverse while held, release, orbit and reset. Trusted mouse events; no cuts. |
| `git diff --check` | Passed. |
| Dependency install / audit | Dependency graph unchanged from the initial verified lockfile. Its cached `npm ci --offline` and zero-vulnerability audit remain recorded in the initial implementation history. Build/runtime need no model key or remote asset request. |
| Distribution | Artifact tests pass: no private reference, image/model/video/font files or generation endpoint. Source-generated maps exist only at runtime. |

The optional Playwright scripts use installed Chrome here; alternatively install bundled Chromium with `npx playwright install chromium`. Application build/runtime need no browser binary. Universal Repo Genesis strict verification remains unavailable because upr.py is absent from this repo and the installed skill roots. Hosted CI and branch protection are not configured. Vite advises that the lazy scene chunk is now approximately **624.2 kB raw / 165.3 kB gzip**; standalone articles still contain no JavaScript or scene import.

## Captures and timing

[Current mobile](captures/mobile.png), [desktop](captures/desktop.png), [close-up](captures/surface-closeup.png), [comparison against rejected version](realism-comparison.html), [gesture video](captures/gesture.mp4). The early revision screenshot is preserved as mobile-realism-first.png. The previous rejected renderer is preserved as chamber-before-realism.png and desktop-before-realism.png. The private clay study is historical craft context and is not the new style target or part of the public build.

90 requestAnimationFrame intervals per viewport after warm-up, reduced motion, DPR 1, final static scene:

| Viewport | Mean interval | p95 |
| --- | --- | --- |
| mobile 390×844 | 16.56 ms | 16.80 ms |
| desktop 1440×1000 | 16.54 ms | 16.70 ms |

Source digest: `f0e9d19dc6cd099750d4cefd05b8849190d4292e4e5f8d38ec3d2c3943f92c2a`. Full metadata: [capture-info.json](captures/capture-info.json).

These measure frame cadence on this Mac, not isolated GPU duration, startup cost, handset performance or a guaranteed frame rate. The scene contains approximately 321k triangles in 261 meshes; the static frame submits approximately 642k triangles/542 draw calls including beauty, geometry-buffer and postprocessing passes. Changing the fold also updates shadows, so its cost differs. Offscreen/hidden rendering pauses, and resolution adapts on sustained slow frames. Runtime startup also generates the PBR maps and implicit skin geometry on the CPU.

## Open gates

Owner must judge the revised material response, lighting, anatomical read and overall proximity to the requested semi-real game art. This pass is not an assertion that the requested visual ceiling is reached. Physical iOS/Android multitouch, Safari, screen readers, real context restoration, startup latency on phones, low-memory GPUs and sustained high-DPR motion performance remain untested. Experimental results in the two articles remain explicitly untested. No historical-ingestion/search/RSS work or publishing is included.
