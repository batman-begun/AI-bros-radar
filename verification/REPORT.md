# Receiver thickness, concavity and glazing · 2026-12-06 ICT

The owner called the preceding overall scene very good and asked to correct only the receiver/lens: thickness, concavity and surface material against the same portrait sample. This pass is limited to that object. The owner approved the implemented visuals, including this receiver pass, on 2026-12-06 and explicitly authorized PR #1 to merge. Deployment/release remain separate decisions.

## Source identity and reproduction

Branch `feature/clay-detector-slice`, [PR #1](https://github.com/batman-begun/AI-bros-radar/pull/1), based on `dc0ce0c000c4b402921401422cc53f4d68820eab`. Capture SHA-256: `9fe55bf55a6dfe8d7a36371bfe5f7a84935eb3e157d9a739a8a8fd4bf66b021e`. Captures were made from the final working source before committing; [metadata](captures/capture-info.json) records its dirty-tree label/base. scripts/capture.mjs hashes scene.ts, surfaces.ts, diorama.ts, receiver.ts, sculpt.ts, cosmos.ts, cinematic.ts, main.ts, timeline.ts, style.css, scripts/pages.mjs and content/entries.json in that order.

Environment: macOS 26.6.2 arm64, Node 26.14.0 / npm 11.21.3, headless Chrome 159.0.8154.59, DPR 1. Functional page viewports: 390×844 and 1440×1000. Matched portrait canvas: 1080×1920. Receiver frontal/oblique raw frames: 1440×800. No T3 preview tab was opened. All image crops are untouched pixel regions of those frames/the original reference, without painting, compositing or rescaling.

## Localized construction changes

- Replaced the constant axial back-face offset with a variable normal-gauge shell. At a steep wall, normal thickness now stays in the tested **0.16–0.27 model-unit** bounds. These are scene units, not physical measurements inferred from the image. The inner spherical-derived profile has a calmer floor and steeper cupped sides near the opening.
- Both skins, the rolled/chipped rim and radial fracture caps share the same exact boundary samples. Each sector is a closed independently moving solid. The rim shows a glaze band, rough porous fired core and back glaze; the old evenly spaced decorative edge blocks are removed.
- Added dedicated `glaze` / `bisque` finishes for the receiver only. The inner material has angular multi-scale crazing, warm crack edges and lower roughness/clearcoat response; the exposed core has its own porous relief and high roughness. Existing ceramic/metal/earth/rock finishes are unchanged. Narrower inlays follow the new surface and remain nearly flush.
- Changed only the shell opening pitch so the lip/concavity reads from the accepted camera. A matrix compensation leaves the crystal and copper cradle in their accepted world transform. Existing terrain, stage, global lighting and camera code are untouched.
- Retained the previous 126 random draws when removing the old rim blocks, preserving the later terrain/vegetation stream. A direct baseline/current comparison of **32 non-receiver meshes**, including attribute/index buffers, world matrices and instance matrices/colours, produced identical SHA-256 `84c16be8fa907cbdcd038fe0e8e54d89a262f413dddf31f032a7cbc370f336ce`. The crystal/coil world matrix is separately asserted to 1e-10 in the integration test.

All geometry and material fields remain source-generated. No dependency, generation API or runtime media was added. Reference/crop files stay out of dist, and the unchanged pinned MPL source/notices and Three.js MIT notices remain distributed.

## Checks actually run

| Check | Result |
| --- | --- |
| `npm test` | HTML generation, TypeScript/Vite build and **15** source/content/artifact/geometry/material tests passed. New coverage includes actual normal thickness at the rim, cupped profile, closed welded-edge incidence, positive signed volume/winding, dedicated glaze/core response and preserved crystal/coil world pose. |
| `NEPGAP_BROWSER=chrome npm run capture` | Renewed product mobile/desktop, full portrait, receiver front/oblique, terrain, timing and source metadata. |
| `NEPGAP_BROWSER=chrome npm run verify:browser` | **10** passing scenarios, including actual pose reversal, held native trail drag, keyboard/reduced motion, synthetic pinch/cancellation, JS-disabled direct articles, WebGL failure/loss, history, identical seeded render output, no remote requests/overflow/JS errors and shader validation checks. |
| `NEPGAP_BROWSER=chrome npm run record` | Renewed uninterrupted trusted-input forward/reverse/release/orbit/reset video. |
| Scope comparison | Non-receiver geometry/instances/matrices matched the preceding revision; temporary baseline module was removed. |
| `git diff --check` | Passed. |

Lockfile/dependencies are unchanged. A clean build still runs offline after dependency installation. Optional capture/browser checks require Chrome or Playwright Chromium; video requires ffmpeg. Hosted CI/branch protection remain unconfigured. Lazy scene chunk is approximately **643.45 kB raw / 172.98 kB gzip**; Vite's size advisory remains visible.

## Evidence and frame samples

[Focused review](receiver-review.html), [sample crop](captures/reference-optics.png), [previous raw receiver](captures/receiver-before-optics.png), [current raw front](captures/receiver-detail.png), [current raw oblique](captures/receiver-profile.png), [full portrait](captures/sample-match.png), [mobile](captures/mobile.png), [desktop](captures/desktop.png), [gesture](captures/gesture.mp4), [browser results](captures/browser-results.json).

Crop recipes, evidence only: `sips --cropToHeightWidth 350 400 --cropOffset 985 295 workspace/reference/celestial-observatory.png --out verification/captures/reference-optics.png`; frontal before/current crops use H=690, W=730, Y=45, X=400; oblique crop uses H=690, W=730, Y=45, X=450. The raw frame files are retained; application build/runtime never reads these crops or the sample.

90 static requestAnimationFrame intervals after warm-up, reduced motion, DPR 1:

| Page viewport | Mean | p95 |
| --- | --- | --- |
| mobile 390×844 | 16.49 ms | 16.70 ms |
| desktop 1440×1000 | 22.06 ms | 33.40 ms |

Observatory root: **412,758 triangles / 51 meshes**, including instances and excluding the celestial stage/floor. Complete static multi-pass submissions: **1,352,242 triangles / 271 calls / 5,500 points**. These are desktop emulation frame intervals, not isolated GPU times or handset guarantees. Fold changes additionally refresh shadows. The extra receiver maps/geometry add startup and memory work. Hidden/offscreen rendering pauses; DPR adapts under sustained slow frames.

## Continuation verification · 2026-12-06 ICT

The interrupted receiver run had already committed and pushed `e96d78e7edc4e86c40c09df9bf9f43767d712658`; local HEAD, the remote feature branch and PR #1 head matched. Its PR title/body still described the preceding `dc0ce0c` pass. The continuation independently reran `npm test` (production build plus all 15 tests) and `NEPGAP_BROWSER=chrome npm run verify:browser` (all 10 scenarios); both passed. `git diff --check` passed. Node/npm remained 26.14.0 / 11.21.3.

The twelve-file capture digest was recomputed as `9fe55bf55a6dfe8d7a36371bfe5f7a84935eb3e157d9a739a8a8fd4bf66b021e`, matching the committed metadata. The 1440×800 front/oblique frames and 1080×1920 portrait were inspected; no recapture or scene change was needed. This follow-up updates only the handoff/verification record and PR metadata. At the continuation handoff, visual acceptance and device/performance limits remained open. The owner subsequently approved the visuals as recorded below.

## Remaining limits

Owner visual review is complete: on 2026-12-06 the owner explicitly approved the visuals, including receiver thickness, cupping, glaze and broken-core response, and requested merge of PR #1. Physical iOS/Android, Safari, assistive technology, true context restoration and sustained high-DPR phone startup/memory/performance remain untested. Article experiment results remain unrun; content routes/claims are unchanged. The visual gate is satisfied. Future content work follows the proposed plan in state/NEXT.md; production publishing approval and host selection remain open.
