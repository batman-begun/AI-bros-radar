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

- Reconcile historical Radar records before a small reviewable import. Preserve distinct source timestamps, including same-day runs and unlogged records.
- Establish stable run/finding/source/relation/journey identities, evidence status and provenance. One finding can belong to several journeys/runs; explain each published relationship.
- Demonstrate one agent and one media-related journey using supported material. Only connect them where evidence supports a bridge; isolated findings are valid.
- Keep demo fixtures separate, imports idempotent and wider publication subject to editorial review. Generate content routes/counts instead of retaining hard-coded two-entry assumptions.

Done: the small batch has validated references and sources; both journeys and their text equivalents work; direct articles remain readable without JavaScript/WebGL.

## 3. Archive, discovery and distribution

Add dated run navigation and finding update history, accessible list/search, then canonical/share metadata, sitemap and RSS from the same content source. Retain native browser history and selected journey/finding/camera when returning from reading. Evolve existing glyph modes only where they support this experience.

## Publication

Prepare static deployment/rollback and smoke-check instructions. Production hosting/domain/deployment remain separate from this handoff. Record revision, live smoke routes and rollback artifact when publication is authorized. No new backend, authentication or generative-media pipeline is required.
