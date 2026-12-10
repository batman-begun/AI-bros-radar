# Next implementation sequence · 2026-12-10 ICT

The owner aligned on the full [interactive research observatory](../intent/EXPERIENCE.md) and requested this handoff for T3code. This supersedes the earlier CI-first recommendation. The accepted observatory remains the home-view craft baseline; celestial layout, camera and navigation are now allowed to evolve.

## 1. Interactive spatial prototype

Merged in PR #3; owner visual/experience acceptance is pending. See [STATUS.md](STATUS.md) and [prototype evidence](../verification/INTERACTIVE.md). Source, captures and verification handoff are complete for review. The reconciled agent/media slice below is also merged in PR #7. Merge status does not establish owner visual/editorial acceptance.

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

Merged in PR #8: accessible `/tra-cuu/` list/search with accent-insensitive Vietnamese, shareable query/run filters and native Back/Forward; two dated run pages derived from the existing verified finding occurrences; article update histories and matching 3D sheet history. No-JS readers retain all findings, run links and dated updates. No additional report or demo was promoted. Evidence: [DISCOVERY.md](../verification/DISCOVERY.md).

Done on `feature/full-radar-sites`: all ten research reports in the original Drive folder, including nested-folder inventory reconciliation, are imported as complete source snapshots and static report pages. Full-text search covers reports and curated findings. A repeat live sync produces no import diff. Existing finding/run identities and the two same-day October reports are preserved. Operational indexes/state/UAT files are inventoried separately. No missing digest or new finding occurrence is invented. See [ARCHIVE.md](../verification/ARCHIVE.md).

Remaining:

1. Use the [ChatGPT Sites handoff](../harness/SITES.md) to import/check this existing project and save a version for owner review. The owner selected Sites for the entire deployment workflow; no alternative hosting setup is needed.
2. When Sites supplies the real public origin, add canonical/share metadata, sitemap and RSS from the same editorial/report sources. Preserve source-check dates, article updates and report timestamps as distinct fields.
3. Continue owner experience/editorial review and physical mobile/Safari/accessibility checks. Additional article extraction from imported reports is editorial follow-up, not a missing report import. Preserve native history and selected journey/finding/camera when returning from reading.

## Publication

Deployment target: **ChatGPT Sites**, explicitly chosen by the owner on 2026-12-10. The static build, unprovisioned `.openai/hosting.json`, route checks, import prompt and saved-version/deploy/rollback guidance are in harness/SITES.md. The owner provisions/saves/deploys through Sites, selects the audience, then records the source revision, saved version, production URL and smoke results. No new backend, authentication or generative-media pipeline is required.
