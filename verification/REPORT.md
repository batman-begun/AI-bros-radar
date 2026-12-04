# First slice verification · 2026-12-05 ICT

Implementation is ready for review, with owner visual acceptance pending. No release, deployment or production smoke test has occurred.

## Reproduction and source identity

Branch `feature/clay-detector-slice`, base `7b5cc5a1cdb8bf8c358d5d1fdb2afcc23100e428`. Captures were made from the working source before its first implementation commit. [capture-info.json](captures/capture-info.json) records that fact and SHA-256 `daecb300ed899bcbe22c95ab3d73547c57cdd8a9a8150ba2996da70ef26afd2c` over, in order, scene.ts, main.ts, timeline.ts, style.css, pages.mjs and entries.json (full relative paths in scripts/capture.mjs). The PR commit pins the remaining harness and notes. This avoids mislabeling the base revision as the rendered implementation.

Environment: macOS 26.6.2 arm64; Node 26.14.0; npm 11.21.3; Google Chrome 159.0.8154.59, headless for reproducible capture/acceptance. Viewports: mobile **390×844**, desktop **1440×1000**, DPR 1. Mobile is a desktop-browser viewport emulation, not a tested physical phone. Shared T3 browser was also used for the early mobile art review and manual scene/control inspection.

## Results

| Command / scenario | Actual result |
| --- | --- |
| `npm ci --offline` | Passed from the local npm cache; reinstalls from committed lockfile. Initial dependency acquisition still needs npm access. |
| `npm run build` | Passed TypeScript + HTML generation + Vite production build. Build performs no media or generation request. |
| `npm test` | 7 passing tests: glyph determinism, interrupted morph continuity, reverse physical state, content graph, standalone HTML, distribution inspection, invalid graph rejection. |
| `NEPGAP_BROWSER=chrome npm run verify:browser` | 10 passing browser scenarios, listed in [browser-results.json](captures/browser-results.json). |
| `NEPGAP_BROWSER=chrome npm run capture` | Mobile, desktop and surface close-up PNGs, plus timing and source identity metadata. |
| `NEPGAP_BROWSER=chrome npm run record` | One uninterrupted MP4: trusted mouse drag advances to ~89%, reverses while still held to ~47%, releases, orbits background and resets. No editing/cuts. |
| `npm audit` / `npm audit --omit=dev` | Zero known vulnerabilities at verification time. |
| `git diff --check` | Passed. |
| Dev request `/workspace/reference/clay-study.webp` | HTTP 403. |
| Universal Repo Genesis `upr.py --strict` | Not run: `upr.py` is neither in this repository nor in the available installed skill roots. |

The initial `npm run verify:browser` could not find Playwright's bundled Chromium 1200. Re-ran using the installed Chrome via the documented environment option; all scenarios then passed. No browser binary is needed to build or run the product.

The build emits Vite's >500 kB chunk advisory for the Three.js scene (~537.6 kB raw / 142.6 kB gzip). It is a separate lazy import. The initial home controller is ~5.7 kB raw; standalone articles contain no JavaScript or scene import.

## Browser flows checked

- Direct open of each article with JavaScript disabled at 390×844: title, full content, sources and related entry remain readable.
- WebGL creation disabled: home content and both entry links survive. Context loss: renderer hides, status explains the interruption, articles remain present.
- Slider End / arrow / forward / reverse: same normalized value produces identical detector, dent, stool and character states.
- Native trail drag: advance to 80%, reverse while held, release at 60%; verified within 3 percentage points of the projected trail target.
- Synthetic two-pointer transition and pointer cancellation: pointer map clears, timeline stays continuous, URL does not change. Native mouse gestures are also recorded. Real multitouch hardware remains untested.
- Reduced motion: explicit endpoint replay, static glyph breathing, instant portal morph; normal motion uses current weights when interrupted.
- Independent fresh reduced-motion pages: canvas PNG data match byte-for-byte at the same seed, viewport and timeline.
- Related article navigation and browser Back restore the originating article.
- No external network requests, page exceptions or mobile horizontal overflow during the acceptance run.

## Captures and performance

[First mobile](captures/mobile-first.png) and [first scene crop](captures/chamber-first.png) preserve the early art-review pass. [Current mobile](captures/mobile.png), [desktop](captures/desktop.png), [close-up](captures/surface-closeup.png), [internal side-by-side](comparison.html) and [gesture video](captures/gesture.mp4) show the branch result. Comparison columns use equal display widths. The reference remains local/private and is never included in dist or a public preview.

90 requestAnimationFrame intervals per viewport after warm-up in headless Chrome, reduced motion, DPR 1:

| Viewport | Mean interval | p95 |
| --- | --- | --- |
| 390×844 | 16.52 ms | 16.70 ms |
| 1440×1000 | 16.48 ms | 16.80 ms |

These measure browser frame cadence on this Mac, not isolated GPU duration or handset performance. Scene diagnostics report ~271k triangles and 199 draw calls in the default view. Resolution adapts downward for sustained slow frames; geometry and glyph identity do not change. Scene pauses rendering offscreen or while the document is hidden.

## Open gates

Owner must judge material richness, soft light, contact shadows, silhouette depth, character craft and miniature scale against the supplied reference. The first slice is not claimed to meet visual parity. Physical iOS/Android touch, Safari, screen-reader output, context restoration on an actual lost device, low-memory GPUs, high-DPR phone frame timing and production hosting have not been tested. The two research entries are source-checked proposals, not executed experimental results. Historical ingestion, full timeline, search, share previews and RSS stay in the next approved milestone.
