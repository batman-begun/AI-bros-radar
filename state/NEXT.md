# Next implementation sequence · 2026-12-07 ICT

The owner aligned on the full [interactive research observatory](../intent/EXPERIENCE.md) and requested this handoff for T3code. This supersedes the earlier CI-first recommendation. The accepted observatory remains the home-view craft baseline; celestial layout, camera and navigation are now allowed to evolve.

## 1. Interactive spatial prototype

Implemented on the review branch; owner visual/experience acceptance is pending. See [STATUS.md](STATUS.md) and [prototype evidence](../verification/INTERACTIVE.md). Source, captures and verification handoff are complete for review. Await owner review before starting the research-backed batch below.

- Put explorable celestial regions in world space; keep three planetary systems, galaxy, nebula and daylight composition. Nebula needs approachable spatial depth; procedural particles/layers are acceptable.
- Make selected satellites in all three systems and selected nebula dust clusters labelled/selectable idea anchors. Do not assign permanent industry categories to planets or make every decorative speck interactive.
- Implement focus-aware orbit/zoom, interruptible camera travel, tap-versus-drag selection, reading sheets, previous point and observatory home. Include keyboard/reduced-motion alternatives and ordinary HTML reading.
- Demonstrate observatory → satellite → nebula cluster → satellite of another system. Clearly mark any demo content rather than presenting it as a real Radar finding.
- Preserve observatory quality and existing reversible animation; keep animation time separate from dated research navigation. Record desktop/mobile evidence and available performance measurements, explicitly stating real-device gaps.

Done: reviewable source/build, cross-region interaction recording, home/local/reading screenshots and acceptance results from EXPERIENCE.md in a feature PR. Add CI/relevant regression checks alongside this work; do not postpone the prototype indefinitely for unavailable devices.

## 2. Research-backed journeys

- Done · Reconcile the 10 reports available in the owner-provided Drive folder. Preserve the two distinct 31 October timestamps, use exact Drive IDs, and keep the 4 December digest `NOT_LOGGED` rather than inventing an eleventh run. See [source reconciliation](../workspace/research/2026-12-09/RADAR-RECONCILIATION.md).
- Done for this slice · Existing finding IDs stay stable; report IDs preserve each distinct run; one occurrence per agent finding is linked; media membership remains unknown. The Remotion→FFmpeg edge explains its conditions and lacks any claim that the tools were tested together.
- Done · The agent and media-documentation routes use supported material and remain separate. No cross-domain relation was added.
- Done for this slice · Demo fixtures remain separate, new articles/routes are source-driven, and build output generates all four real article routes. Owner editorial review remains pending before publication.

Done: one occurrence for each of the two agent findings is recorded; both Remotion/FFmpeg articles are imported as new documentation research with historical Radar membership unknown; their conditional relation has an explicit reason. Demo fixtures remain separate. Both journeys and their text equivalents work; direct articles remain readable without JavaScript/WebGL. The ten-report dated archive has not been imported into runtime content because the available source index is partial and public Drive visibility is unverified.

## 3. Archive, discovery and distribution

Add dated run navigation and finding update history, accessible list/search, then canonical/share metadata, sitemap and RSS from the same content source. Retain native browser history and selected journey/finding/camera when returning from reading. Evolve existing glyph modes only where they support this experience.

## Publication

Prepare static deployment/rollback and smoke-check instructions. Production hosting/domain/deployment remain separate from this handoff. Record revision, live smoke routes and rollback artifact when publication is authorized. No new backend, authentication or generative-media pipeline is required.
