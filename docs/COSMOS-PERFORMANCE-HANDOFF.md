# Cosmos · 3D performance handoff to T3Code

The owner approved the current Cosmos 3D composition, floating panels, responsive layout, gestures and navigation. Preserve that interaction and visual baseline. Cosmos is a standalone UI/UX showcase; TopGit & AAIF Radar runs as a separate editorial site.

## Current baseline

The deployed [owner-only Cosmos Site](https://cosmos.batmanbegun.chatgpt.site) contains the full standalone version at Sites source revision `fdda5894df24b8c369a214c4b26d5963cf5ab5fa`. Open that existing Site in the owner's Sites workspace and use its source checkout for profiling. The GitHub handoff branch contains this brief. If needed, export the Sites source through the owner workspace for T3Code instead of benchmarking the older Radar-coupled GitHub tree. The current build reports a scene chunk of about 651 kB minified (176 kB gzip); treat size as a lead and establish its impact through traces.

## Reproduce and attribute

- Owner observation: approximately five seconds before the first visible 3D frame and noticeable lag during zoom. This is a report, not a controlled measurement.
- Record the Cosmos Site source revision and profile the same production build locally and on ChatGPT Sites. Compare cold and warm loads over identical throttling and hardware. Use at least one representative Android phone, one iPhone/Safari if available and one desktop.
- Mark navigation, scene-chunk request/finish, renderer initialization, synchronous scene construction, GPU upload/shader compilation and first visible frame. Track first interactive frame separately. Capture long tasks, frame-time p50/p95, draw calls and DPR while wheel and pinch zooming.
- Attribute the cost to the evidence: network/hosting, parsing, geometry/material creation, shader/GPU work, rendering or UI layout. Test suspected costs independently. Don't classify the problem as Sites overhead without a local/hosted comparison.

## Improve and verify

Keep the camera framing, mesh/material appearance, floating labels, readable sheets, touch orbit/pinch, wheel zoom, keyboard paths and reduced-motion/fallback behavior. Choose changes based on the profile, such as deferring off-screen geometry/textures, preloading only the measured critical chunk, instancing repeated meshes, batching label layout and using adaptive DPR only if visual comparisons pass.

Proposed review targets on the agreed Android baseline: median first visible 3D frame at or below 2.5 s on a cold load and p95 frame time at or below 33 ms during a repeatable 10 s zoom gesture, with no visual regression. If hardware or bandwidth makes either target unrealistic, quantify the measured improvement and document the bottleneck. Record five cold and five warm startup runs per tested environment, before/after traces, responsive screenshots and any device gaps. Confirm that the standalone site contains no Radar screens or runtime content. Keep deployment separate from this handoff PR.
