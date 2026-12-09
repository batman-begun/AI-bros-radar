# Interactive research journey · prototype evidence

2026-12-07 ICT. Implementation review: [PR #3](https://github.com/batman-begun/AI-bros-radar/pull/3), branch `feature/interactive-research-journey`, based on main `5fe662b`. Owner visual/experience acceptance of this prototype is pending. The approved observatory geometry/materials are preserved; no production deployment has occurred.

The prototype provides all three planetary regions, four selected satellite anchors and two selectable nebula clusters in world space. A separate camera state controls focus, orbit, zoom, interruptible travel and previous/home. Reading sheets expose the claim, evidence status, reason to read, proposed experiment, sources/history and full static URL. Browser Back restores the selected finding, journey and camera. Ordinary HTML lists and all six article/demo URLs survive unavailable WebGL or JavaScript.

The agent pilot is observatory → Jupiter skill finding → **demo** evidence ledger in the nebula → Saturn evaluation finding. The original media demonstration on Mars → nebula → Saturn remains **DEMO**. A separate source-backed media route connects new Remotion and FFmpeg documentation findings; it claims no render/concat experiment or historical Radar membership. A second agent question reuses the existing evaluation/skill findings without duplicate content. Demo bridges remain labelled as design examples.

## Verified source and checks

- `npm test`: 21 tests passed locally, including existing geometry/material/reversal checks and navigation interruption, snapshot validation, world-space/depth, graph identity/provenance and static content routes.
- `NEPGAP_BROWSER=chrome npm run verify:journey`: 25 scenarios passed at 390×844 and 1440×1000. Includes native pointer selection versus drag, trusted CDP touch pinch/continuation/cancellation, keyboard selection, reduced motion, all regions/anchors, demo and source-backed media routes, text scrolling, label collision/overflow, native article Back, direct selection URLs, interruption and context loss.
- `NEPGAP_BROWSER=chrome npm run verify:browser`: all 10 existing scenarios pass on the final runtime source, including reversible actual moving poses, no-JS/WebGL fallback, deterministic fresh renders, context loss and no remote requests/JS/shader exceptions.
- Clean local clone at runtime commit `92851e7`: `npm ci` (33 packages, audit found zero vulnerabilities), then `npm run build --offline` passed with Node 24.16.0 / npm 11.13.0. Its `dist` matches the Node 26.14.0 / npm 11.21.3 working build byte for byte (`diff -qr` returned no differences). No environment file, key, media generation or remote scene input is needed.
- `src/diorama.ts`, `receiver.ts`, `sculpt.ts` and `surfaces.ts` are byte-identical to main `5fe662b`; existing physical geometry/material tests remain in place. The spatial camera is independent of the physical timeline.
- Screenshots, timing metadata and an uninterrupted recording are reproduced by `capture:journey` and `record:journey`, against built `dist` at runtime commit `92851e7`. First-slice captures remain separate historical evidence. Review the [local comparison/gallery](journey-review.html), [continuous cross-region video](captures/journey/cross-region.mp4), [capture metadata](captures/journey/capture-info.json) and [recording action times](captures/journey/recording.json).
- GitHub Actions is configured for clean install, source/build checks and both browser suites. Hosted execution is tracked on PR #3; local results above are independent of hosted status.

## Radar/media research import · 2026-12-09 ICT

Ten reports in the owner-provided Drive folder were read and reconciled in [RADAR-RECONCILIATION.md](../workspace/research/2026-12-09/RADAR-RECONCILIATION.md). The two 31 October runs retain distinct IDs and timestamps. The existing Agent Skills placebo and Promptfoo findings each have one verified report occurrence; later deduplication and context mentions are not counted as findings. The Remotion Composition and FFmpeg concat articles are new public-documentation research, with historical Radar membership left unknown. Digest 04/12 remains `NOT_LOGGED`. The full dated report archive was not copied into runtime content because the available LUMOS maps are partial and Drive link visibility is unverified.

The new route is `media-docs`; its two findings have stable IDs and one explained, conditional workflow relationship. Two demo media records and the original `media` demo route remain separate. Static generated pages preserve all four real articles without JavaScript/WebGL, and the two verified Radar occurrences link to their source reports with a Drive-login note. New mobile/desktop captures are stored as `media-remotion-*` and `media-ffmpeg-*` in `captures/journey/`.

## Recorded performance

Captured on macOS arm64 with Chrome 159.0.8154.59, DPR 1, reduced motion for stills. Runtime/content source commit: `8b89a075c2a93df78f231cac36e4b710747ef8bb`; SHA-256 over the listed runtime/content/build inputs: `550629332270cb7bc253be1c6ba1862529f9991d7a1ebea21275ab5c4379a771`. The evidence commit does not alter those inputs. Metadata lists every hashed path.

Navigation to the first scene frame took **4,685 ms** locally. Each sustained sample uses 180 requestAnimationFrame intervals after 30 warm-up frames; renderer diagnostics are also recorded, rather than substituting DOM readiness for render time.

| View | Mean frame | p95 | Renderer submissions / triangles |
| --- | ---: | ---: | ---: |
| 390×844 home | 16.67 ms | 16.8 ms | 310 / 1,373,454 |
| 390×844 nebula, sustained orbit | 16.67 ms | 16.7 ms | 42 / 282,054 |
| 1440×1000 home | 21.11 ms | 33.4 ms | 310 / 1,373,454 |
| 1440×1000 Mars, sustained orbit | 16.67 ms | 16.7 ms | 132 / 814,774 |

These are desktop GPU results with emulated mobile viewports, not a phone performance claim. Local space views skip contact AO; home and the accepted detail views retain it. Progressive focus reduces visible submissions without hiding celestial regions on approach. The heavy source generation/startup and ~651 kB (~176 kB gzip) lazy scene chunk remain material optimization opportunities.

## Acceptance evidence

| Brief requirement | Evidence / result |
| --- | --- |
| Home craft, three systems, galaxy, nebula | Matched 1080×1920 baseline/current images in journey-review.html; original diorama/material source unchanged. Owner parity decision pending. |
| Satellites in every system, selectable nebula and depth | Four satellite/two nebula anchors, stable world coordinates, volumetric points; local views, picking and orbit checks pass. |
| Guided and free exploration, previous/home | Agent and media pilot recordings; non-pilot anchors also reachable through region labels and the complete named list. |
| Readable waypoints and explained relationships | Sheet/full HTML exposes claims, status, why, proposed exercise/experiment, sources/history and explicit next reasons. No unverified demo is labelled research. |
| Reuse of findings and provenance | Existing agent journeys reuse stable findings; a separate media route uses two documented findings and an explained conditional edge. One Radar occurrence each is verified for the agent findings; media history remains unknown. The ten-report archive is an internal reconciliation record, not a full runtime import. |
| Mobile/desktop gesture and access | Both viewport suites pass tap/drag (including dragging labels), pinch/cancellation, keyboard, reduced motion, sheet scroll isolation, selected-moon visibility, label collisions/overflow and history restoration. |
| Source-only build and repeatability | Clean clone/offline build, asset exclusion checks, fixed-seed render equality, preserved license/source notices and configured CI. |

## Limits and next

These are macOS arm64 desktop Chrome results, including emulated mobile viewports/touch, not physical phone, Safari or assistive-technology verification. The source-generated observatory still has an expensive renderer/startup path and the scene chunk exceeds Vite's 500 kB warning threshold; measured startup and sustained timing are listed separately above. No external scene/media request, generation service, API key or private reference enters the production artifact.

Next: owner experience/content review of the current PR. The initial historical reconciliation and small agent/media import are complete. A complete dated run archive, the missing 04/12 digest and owner acceptance of the new UI/content remain open; do not represent the media documentation as historical Radar output or as a tested pipeline.
