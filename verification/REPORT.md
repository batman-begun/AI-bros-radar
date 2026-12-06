# Celestial sculpt and material pass · 2026-12-06 ICT

The owner supplied a new portrait sample and requires equivalent quality in geometry detail, surface detail, colour and perceived physical roughness. The exact attachment is retained as `workspace/reference/celestial-observatory.png`. This is the current quality floor, beyond a composition/style resemblance. **Visual equivalence remains awaiting owner review; automated passes do not establish it.** No release or deployment.

## Reproduction and source identity

Branch `feature/clay-detector-slice`, [PR #1](https://github.com/batman-begun/AI-bros-radar/pull/1), based on `ed8e21378c1a922ea7d5b1e64c07a40668ba638c`. Final images were captured before this commit. Their source SHA-256 is `ebd5df7c0e702f3d0f70c50fb2cebb23cdcff6f25eea3441e585b6060e39502f`, recorded with the dirty-tree label and base revision in [capture-info.json](captures/capture-info.json).

The digest concatenates scene.ts, surfaces.ts, diorama.ts, sculpt.ts, cosmos.ts, cinematic.ts, main.ts, timeline.ts, style.css, scripts/pages.mjs and content/entries.json in the order in scripts/capture.mjs. The current reference and all captures remain development evidence only; neither is imported by application code or copied into dist.

Environment: macOS 26.6.2 arm64, Node 26.14.0 / npm 11.21.3, headless Chrome 159.0.8154.59, DPR 1. Functional page viewports: 390×844 and 1440×1000. The portrait art capture is a clean 1080×1920 canvas with matched aspect ratio, not a composite of the reference. Receiver and terrain close-ups are clean 1440×800 canvas frames. Product captures retain HTML controls. No T3 browser tab was opened.

## Geometry and physical surface work

- Corrected the inward-facing aperture normals. The receiver now shows its intended inner concavity. Its independently moving sectors retain actual wall thickness and fracture caps. Procedural glaze crazing and pores sit over the ceramic body, rather than substituting for its geometry.
- Tessellated large extrusions before normal-directed displacement. Steps use closed irregular paving solids with chipped/bevelled contours; the facade wraps onto a true conical profile with real porthole/arched openings and a supporting worn plinth. The receiver clears its bearing so the lower bowl remains visible. The peeled lip is a closed thick arched solid over a recessed earth ledge and exposed pebbles.
- A 3D mineral-cell field sculpts rock relief and warm exposed seams, with a distinct oxidized face colour. Small inclusions retain lower detail. Vegetation uses bent leaf blades, cushions and branched seed stalk geometry.
- Shared 1024² procedural albedo, roughness and height maps per finish. Triplanar sampling uses model units so surfaces are not stretched over different UV layouts. Surface derivatives now produce correctly scaled relief in the lighting normal. Copper oxidation independently varies colour, roughness and metalness; ceramic, mineral and earth finishes use different pore/crazing/striation fields. Bright-channel overflow is clamped and covered by a regression test. Reused scalar fields reduce generation work and are released after atlas creation.
- Convex amethyst with irregular facets, transmission/attenuation, clearcoat and increased reflection response. Ringed and gas-giant spheres, orbital rings and six moons are genuine meshes; cloud wisps, galaxy dust and the small nebula are deterministic procedural shaders/points. The celestial stage is camera-relative visual staging, not a scientific orbital simulation.
- Warm key/cool fill, code-built reflections, contact occlusion, filtered VSM shadows, HDR antialiasing, restrained bloom and ACES display conversion. Close inspection hides the celestial objects; pinch/keyboard zoom can now reach 0.36× camera distance. Static batching preserves every independent physical pivot.

No dependency or external image/model/texture was added to runtime/build. The new geometry addons are part of the pinned Three.js MIT package. Pinned MPL glyph/morph files remain unchanged and ship with corresponding source/licenses. The attached sample is never used as a backdrop or material map.

## Verification

| Check | Result |
| --- | --- |
| `npm test` | Production HTML generation, TypeScript, Vite build and 11 source/content/artifact/geometry/material tests passed. |
| `NEPGAP_BROWSER=chrome npm run verify:browser` | 10 scenarios passed; shader compilation/validation console errors are now also captured. Includes actual moving-pose reversal, native held trail dragging, keyboard/reduced motion, cancellation/synthetic pinch, JS-disabled routes, WebGL failure/loss, native history, byte-identical seeded renders and no remote requests/overflow/JS errors. |
| `NEPGAP_BROWSER=chrome npm run capture` | Matched portrait, product mobile/desktop, closer product view, receiver/terrain details and source/frame metadata refreshed. |
| `NEPGAP_BROWSER=chrome npm run record` | Trusted forward drag, reverse while held, release, orbit and reset. Timeline is explicitly scrolled into view under the taller portrait layout. Uninterrupted video, no cuts. |
| `git diff --check` | Passed. |
| Distribution | No scene media, reference image, fonts or generation endpoint in dist; direct article HTML remains script-free. |

Dependencies/lockfile are unchanged from the preceding offline-install pass (33 installed packages, zero audit findings at that check); no new network-dependent build step. Optional browser verification requires installed Chrome or Playwright Chromium; recording requires ffmpeg. Hosted CI and branch protection remain unconfigured. Vite retains a lazy-scene size advisory: approximately **641.29 kB raw / 172.05 kB gzip**.

## Evidence and performance limits

[Current sample vs renderer](celestial-review.html), [clean 1080×1920 output](captures/sample-match.png), [receiver detail](captures/receiver-detail.png), [terrain detail](captures/terrain-detail.png), [product mobile](captures/mobile.png), [desktop](captures/desktop.png), [gesture video](captures/gesture.mp4), [browser results](captures/browser-results.json). `chamber-before-celestial.png` preserves the preceding observatory pass. Older industrial/toy comparisons are historical.

90 static requestAnimationFrame intervals after warm-up, reduced motion, DPR 1:

| Page viewport | Mean interval | p95 |
| --- | --- | --- |
| mobile 390×844 | 16.56 ms | 16.80 ms |
| desktop 1440×1000 | 21.44 ms | 33.40 ms |

The observatory root contains **401,646 triangles in 45 meshes**, including vegetation instances, excluding the celestial stage/floor. The complete static frame submits **1,318,906 triangles / 190 calls / 5,500 points** across transmission, beauty, geometry-buffer and postprocessing. These intervals measure frame cadence on this Mac, not isolated GPU time or a handset guarantee. Fold motion additionally refreshes filtered shadow maps. Procedural atlas/geometry creation still has a CPU startup cost. Hidden/offscreen rendering pauses and DPR adapts on sustained slow frames. The 1080×1920 artwork capture is evidence of detail, not a mobile frame-rate benchmark.

## Open visual gate

The owner must judge equivalence with the supplied sample, including sculptural richness, material colour/roughness, crystal/copper response and botanical volume. Physical iOS/Android, Safari, assistive technology, real context restoration, startup/memory and sustained high-DPR phone performance remain untested. The two editorial experiments remain explicitly unrun. Next is owner art review and requested corrections; historical ingestion/search/share/RSS remain gated on visual acceptance. Host/publishing approval remain open.
