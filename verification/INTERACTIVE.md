# Interactive research journey · prototype evidence

2026-12-07 ICT. Implementation review branch: `feature/interactive-research-journey`, based on main `5fe662b`. Owner visual/experience acceptance of this prototype is pending. The approved observatory geometry/materials are preserved; no production deployment has occurred.

The prototype provides all three planetary regions, four selected satellite anchors and two selectable nebula clusters in world space. A separate camera state controls focus, orbit, zoom, interruptible travel and previous/home. Reading sheets expose the claim, evidence status, reason to read, proposed experiment, sources/history and full static URL. Browser Back restores the selected finding, journey and camera. Ordinary HTML lists and all six article/demo URLs survive unavailable WebGL or JavaScript.

The agent pilot is observatory → Jupiter skill finding → **demo** evidence ledger in the nebula → Saturn evaluation finding. The media pilot is Mars → nebula → Saturn and is **entirely DEMO**. A second agent question reuses the existing evaluation/skill findings without duplicate content. Demo bridges are labelled as design examples, not research evidence. No Radar runs, historical reports, results or media pipeline success have been invented or imported.

## Verification in progress

- `npm test`: 20 tests passed locally, including existing manifold/thickness/concavity/material/physical reversal checks and new navigation interruption, snapshot validation, world-space/depth, graph identity/provenance and static demo-route checks.
- `NEPGAP_BROWSER=chrome npm run verify:journey`: 21 scenarios passed at 390×844 and 1440×1000. Includes native pointer selection versus drag, trusted CDP touch pinch/continuation/cancellation, keyboard selection, reduced motion, all regions/anchors, both pilot routes, text scrolling, label collision/overflow, native article Back, direct selection URLs, interruption and context loss.
- Existing 10-scenario browser suite passed during implementation. Final-source rerun and clean-clone proof are pending this evidence checkpoint.
- Current screenshots/timing and an uninterrupted recording are being finalized with `capture:journey` and `record:journey`. First-slice captures remain separate historical evidence.
- GitHub Actions is configured for clean install, source/build checks and both browser suites. Hosted execution is pending the PR.

## Limits and next

These are macOS arm64 desktop Chrome results, including emulated mobile viewports/touch, not physical phone, Safari or assistive-technology verification. The source-generated observatory still has an expensive renderer/startup path and the scene chunk exceeds Vite's 500 kB warning threshold; sustained timing will be recorded separately from startup and DOM readiness. No external scene/media request, generation service, API key or private reference enters the production artifact.

Next: finish the evidence/PR handoff, then await owner experience/visual review. The next implementation slice defined by state/NEXT.md is reconciliation of a small historical Radar batch and research-backed agent/media journeys; it requires original records and editorial review. Do not expand the demo graph into claimed research or begin bulk ingestion.
