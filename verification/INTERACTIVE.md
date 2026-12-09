# Interactive research journey · prototype evidence

2026-12-07 ICT. Implementation review: [PR #3](https://github.com/batman-begun/AI-bros-radar/pull/3), branch `feature/interactive-research-journey`, based on main `5fe662b`. Owner visual/experience acceptance of this prototype is pending. The approved observatory geometry/materials are preserved; no production deployment has occurred.

The prototype provides all three planetary regions, four selected satellite anchors and two selectable nebula clusters in world space. A separate camera state controls focus, orbit, zoom, interruptible travel and previous/home. Reading sheets expose the claim, evidence status, reason to read, proposed experiment, sources/history and full static URL. Browser Back restores the selected finding, journey and camera. Ordinary HTML lists and all six article/demo URLs survive unavailable WebGL or JavaScript.

The agent pilot is observatory → Jupiter skill finding → **demo** evidence ledger in the nebula → Saturn evaluation finding. The media pilot is Mars → nebula → Saturn and is **entirely DEMO**. A second agent question reuses the existing evaluation/skill findings without duplicate content. Demo bridges are labelled as design examples, not research evidence. No Radar runs, historical reports, results or media pipeline success have been invented or imported.

## Verified source and checks

- `npm test`: 20 tests passed locally, including existing manifold/thickness/concavity/material/physical reversal checks and new navigation interruption, snapshot validation, world-space/depth, graph identity/provenance and static demo-route checks.
- `NEPGAP_BROWSER=chrome npm run verify:journey`: 23 scenarios passed at 390×844 and 1440×1000. Includes native pointer selection versus drag, trusted CDP touch pinch/continuation/cancellation, keyboard selection, reduced motion, all regions/anchors, both pilot routes, text scrolling, label collision/overflow, native article Back, direct selection URLs, interruption and context loss.
- `NEPGAP_BROWSER=chrome npm run verify:browser`: all 10 existing scenarios pass on the final runtime source, including reversible actual moving poses, no-JS/WebGL fallback, deterministic fresh renders, context loss and no remote requests/JS/shader exceptions.
- Clean local clone at runtime commit `92851e7`: `npm ci` (33 packages, audit found zero vulnerabilities), then `npm run build --offline` passed with Node 24.16.0 / npm 11.13.0. Its `dist` matches the Node 26.14.0 / npm 11.21.3 working build byte for byte (`diff -qr` returned no differences). No environment file, key, media generation or remote scene input is needed.
- `src/diorama.ts`, `receiver.ts`, `sculpt.ts` and `surfaces.ts` are byte-identical to main `5fe662b`; existing physical geometry/material tests remain in place. The spatial camera is independent of the physical timeline.
- Screenshots, timing metadata and an uninterrupted recording are reproduced by `capture:journey` and `record:journey`, against built `dist` at runtime commit `92851e7`. First-slice captures remain separate historical evidence. Review the [local comparison/gallery](journey-review.html), [continuous cross-region video](captures/journey/cross-region.mp4), [capture metadata](captures/journey/capture-info.json) and [recording action times](captures/journey/recording.json).
- GitHub Actions is configured for clean install, source/build checks and both browser suites. Hosted execution is tracked on PR #3; local results above are independent of hosted status.

## Recorded performance

Captured on macOS arm64 with Chrome 159.0.8154.59, DPR 1, reduced motion for stills. Runtime source commit: `92851e7f72f101363142e66ec358de1dfd15a806`; SHA-256 over the listed runtime/content/build inputs: `81a3d730be4e5020aa31f31eb2c0b4a560807815ad58ef868af65d50a45cea7d`. The later evidence/handoff commit does not alter those inputs. Metadata lists every hashed path.

Navigation to the first scene frame took **4,616 ms** locally. Each sustained sample uses 180 requestAnimationFrame intervals after 30 warm-up frames; renderer diagnostics are also recorded, rather than substituting DOM readiness for render time.

| View | Mean frame | p95 | Renderer submissions / triangles |
| --- | ---: | ---: | ---: |
| 390×844 home | 16.67 ms | 16.8 ms | 300 / 1,368,150 |
| 390×844 nebula, sustained orbit | 16.67 ms | 16.7 ms | 42 / 282,054 |
| 1440×1000 home | 21.20 ms | 33.4 ms | 300 / 1,368,150 |
| 1440×1000 Mars, sustained orbit | 16.67 ms | 16.7 ms | 129 / 813,198 |

These are desktop GPU results with emulated mobile viewports, not a phone performance claim. Local space views skip contact AO; home and the accepted detail views retain it. Progressive focus reduces visible submissions without hiding celestial regions on approach. The heavy source generation/startup and ~651 kB (~176 kB gzip) lazy scene chunk remain material optimization opportunities.

## Acceptance evidence

| Brief requirement | Evidence / result |
| --- | --- |
| Home craft, three systems, galaxy, nebula | Matched 1080×1920 baseline/current images in journey-review.html; original diorama/material source unchanged. Owner parity decision pending. |
| Satellites in every system, selectable nebula and depth | Four satellite/two nebula anchors, stable world coordinates, volumetric points; local views, picking and orbit checks pass. |
| Guided and free exploration, previous/home | Agent and media pilot recordings; non-pilot anchors also reachable through region labels and the complete named list. |
| Readable waypoints and explained relationships | Sheet/full HTML exposes claims, status, why, proposed exercise/experiment, sources/history and explicit next reasons. No unverified demo is labelled research. |
| Reuse of findings and provenance | Two journeys refer to the same existing findings. Validator checks unique IDs and relation endpoints, rejects unsupported real links/unmarked demo bridges. No Radar dates or runs inferred. |
| Mobile/desktop gesture and access | Both viewport suites pass tap/drag (including dragging labels), pinch/cancellation, keyboard, reduced motion, sheet scroll isolation, selected-moon visibility, label collisions/overflow and history restoration. |
| Source-only build and repeatability | Clean clone/offline build, asset exclusion checks, fixed-seed render equality, preserved license/source notices and configured CI. |

## Limits and next

These are macOS arm64 desktop Chrome results, including emulated mobile viewports/touch, not physical phone, Safari or assistive-technology verification. The source-generated observatory still has an expensive renderer/startup path and the scene chunk exceeds Vite's 500 kB warning threshold; measured startup and sustained timing are listed separately above. No external scene/media request, generation service, API key or private reference enters the production artifact.

Next: owner experience/visual review of the feature PR. The next implementation slice defined by state/NEXT.md is reconciliation of a small historical Radar batch and research-backed agent/media journeys; it requires original records and editorial review. Do not expand the demo graph into claimed research or begin bulk ingestion.
