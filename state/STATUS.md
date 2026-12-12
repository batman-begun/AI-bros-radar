# Live handoff · research discovery · 2026-12-10 ICT

2026-12-12 ICT · [TopGit & AAIF Radar](../knowledge/research/topgit-radar/README.md) now has 12 standalone Vietnamese editions for general readers. Keep public Markdown and site articles aligned. Explain terms, cite sources and separate proposed tests from reported results. Historical imports and Cosmos remain unchanged.

2026-12-12 ICT · [OpenJarvis](../knowledge/research/topgit-radar/TOPGIT_2026-12-12_2322_ICT.md) added to the separate TopGit editorial archive. Proposed handoff evaluation only. Cosmos and the historical snapshot corpus are unchanged.

## Current assignment for T3code

Latest remote progress: PR #8 is merged into main as `45323cc`. This continuation is on `feature/full-radar-sites`, based on that merged revision. The owner explicitly requested all research reports in the supplied Drive folder and chose **ChatGPT Sites** for deployment.

Delivered in this slice: all ten complete Radar reports are versioned in `content/reports/` with source ID, original timestamp, export-byte checksum and retrieval time in `content/radar-reports.json`. A live recursive public-Drive inventory scanned four folders and 61 items: ten daily/weekly research reports; remaining items are supporting indexes/state/UAT, not new Radar discoveries. The two 31 October runs remain separate, the seven known G1 aliases are retained, and the three later reports use exact Drive identities. Existing article and run URLs stay stable. Full report text is readable without JavaScript/WebGL and searchable alongside the four curated findings at `/tra-cuu/`.

Source completeness is at report level. This does not claim every historical finding has been rewritten into an article or independently reproduced. Media documentation retains unknown Radar membership; demo fixtures remain separate. No 4 December digest was found, so `NOT_LOGGED` is preserved. `npm run sync:radar` is a separate source-maintenance command; offline build never fetches Drive. Repeating the live sync with unchanged sources produces byte-identical manifests, inventory and exports.

Sites preparation: `.openai/hosting.json` has no fake project ID, database/object-storage bindings or secrets. `npm ci` → `npm run build` produces the full static `dist/` tree. `npm run verify:sites` checks all routes, internal links, JS/CSS bytes and content types on a static host with no SPA fallback. [Sites handoff](../harness/SITES.md) provides the project contract and an import/save-version prompt based on official Sites documentation. Sites provisioning, saved-version acceptance and production deployment are performed in the owner's ChatGPT account; none has been claimed here.

Local verification: build and all 29 source/data/geometry/material/navigation tests pass; all 10 archive/discovery, 10 baseline and 25 journey browser scenarios pass at 390×844 and 1440×1000. All three strict static-host checks pass (20 routes, 30 artifact files). Clean clone of source commit `cc2c278` passes `npm ci`, offline build and static-host checks; all 30 dist files are byte-identical to the locally verified artifact, and generated tracked source is unchanged. Source, screenshots and handoff are complete for review. Hosted checks remain separate from local verification. See [archive/Sites evidence](../verification/ARCHIVE.md), [review gallery](../verification/archive-review.html) and [live inventory](../workspace/research/2026-12-10/drive-inventory.json).

Next: owner imports this branch/project in Sites, checks compatibility, saves a version and reviews that version before deploying. After Sites assigns the real origin, complete canonical/share metadata and feeds against that origin. Optional further editorial work can extract additional evidence-backed findings from the imported reports; the requested report import itself is complete. Real phones, Safari and assistive technology remain unverified.

## Previous discovery handoff · 2026-12-10

Latest remote progress: PR #7 is merged into main as `9aac7eb`; its hosted `verify` check passed. PRs #3, #5 and #6 are also merged. The ten-report reconciliation, four real article routes and source-backed agent/media routes are now on main. Owner visual/experience/editorial acceptance and publication remain separate from merge status.

Current branch: `feature/research-discovery`, based on `origin/main` at `9aac7eb`. This continuation implements the archive/discovery slice from [NEXT.md](NEXT.md): `/tra-cuu/` lists all real findings, searches Vietnamese with or without accents, filters verified Radar occurrences versus unknown membership, and shares filters in the URL with native Back/Forward. Two generated `/radar/` pages link the existing verified occurrences to articles and original reports. Four articles and the 3D reading sheet now expose dated editorial/source-check history.

Scope: the two run records are derived from metadata already in `content/entries.json`; the other eight reconciled reports are not imported. Run identity remains independent of date, with checks for same-day runs, shared findings, conflicting metadata and route collisions. Remotion/FFmpeg membership remains unknown; demos stay outside the research list; digest 04/12 remains `NOT_LOGGED`. Update notes describe source checks and editorial reconciliation, not new experiments or fresh source verification.

Verification: `npm test` passes 25 tests; discovery capture/check command passes 8 scenarios at 390×844 and 1440×1000; baseline browser suite passes 10 scenarios. All 25 journey regression scenarios also pass. A fresh clone of source commit `153d949` passes `npm ci` and offline build; its 22 dist files match the locally verified artifact byte for byte. Source, screenshots, clean-build evidence and handoff are ready for owner review. Hosted checks on this branch are separate from these local results; no deployment occurred. [Discovery evidence](../verification/DISCOVERY.md) and [review gallery](../verification/discovery-review.html) carry source identity, results and device gaps. The CI workflow now also runs `verify:discovery`.

Next: complete the remaining archive/distribution work in [NEXT.md](NEXT.md), beginning with reviewed run/finding intake for the remaining reports. Canonical/share metadata, sitemap and RSS need the chosen public origin. Owner experience/content review, physical-device checks and release are still open.

## Prior prototype and research handoff · 2026-12-07–09

The owner aligned on the [interactive research observatory](../intent/EXPERIENCE.md) and requested this repository handoff. The reviewable prototype is implemented: selected satellites of all three planetary systems and selected nebula dust clusters are idea waypoints; the environment supports focus-aware rotation, zoom and navigation. Demonstrate observatory → satellite → nebula cluster → satellite of another system, with readable content and explicit return controls.

Preserve the accepted observatory craft/home view. World-space celestial layout, camera/focus architecture and content navigation may evolve to deliver this direction. No permanent planet-per-industry mapping is approved; research spans media/video pipelines and other fields as well as agents. Full requirements, content distinctions, gesture rules and acceptance are in EXPERIENCE.md. The two original agent entries retain their stable URLs; two new media articles are sourced from public documentation, with unknown Radar history. Demo fixtures remain separate and are not verified historical findings.

Status · 2026-12-07 ICT: the interactive spatial prototype is implemented on `feature/interactive-research-journey` in [PR #3](https://github.com/batman-begun/AI-bros-radar/pull/3); owner visual/experience review is pending. World-space systems, six stable finding anchors (four satellites and two nebula clusters), focus-aware camera travel/orbit/zoom, previous/home, compact reading, static routes and native article Back restoration are implemented. The agent pilot includes one explicit demo waypoint; the media pilot is entirely DEMO. Two real editorial findings are reused across journeys without duplicates. No historical Radar corpus has been imported.

Camera interruption follow-up: freeze the last rendered pose rather than advancing to a new interpolation between frames; this removes the measurable jump discovered by the animated-travel browser assertion.

Mobile composition follow-up: lift the selected waypoint above the reading sheet using a camera projection offset, keeping the actual world focus/orbit unchanged.

Gesture follow-up: projected labels use the same pointer ownership as the canvas, so dragging from a label cannot trigger its native click; keyboard activation stays native. This correction is included in the journey regression check.

Local verification: 20 source/data/geometry/material tests, all 10 existing browser scenarios and 23 journey browser scenarios pass on runtime commit `92851e7`. A clean clone (`npm ci`, `npm run build --offline`, Node 24) produces byte-identical `dist` to the local Node 26 build. Current screenshots, sustained timing and a continuous cross-region video are in [prototype evidence and limits](../verification/INTERACTIVE.md) / [review gallery](../verification/journey-review.html). GitHub Actions runs source/build and both browser suites; hosted checks are tracked on PR #3 and remain separate from the completed local verification. PR #1 remains the approved observatory baseline. Physical phones, Safari and assistive technology remain unverified; new visual/experience acceptance and deployment remain separate owner decisions.

## CI runner follow-up · 2026-12-07 ICT

The owner requested a single-variable CI check on PR #3 before merge: pin `runs-on` to `ubuntu-24.04`, retaining Node 22, Playwright 1.57.0, the lockfile and all test commands. The preceding hosted run passed all 20 source tests, then failed installing Chromium on the Ubuntu 26.04 runner; neither browser suite ran. The failure excerpt and new-run verification record are in [CI-RUNNER.md](../verification/CI-RUNNER.md). Hosted confirmation of both `verify:browser` and `verify:journey` is pending the runner-only push.

The separate research agent completed draft agent/media findings and an inventory in commit `8d67ba1` on `t3/radar-source-research`. Original Radar Drive reports and the `NOT_LOGGED` digest remain unavailable, so these are research drafts, not verified Radar history. No corpus has been imported. Prototype-dependent implementation waits for hosted CI; production release remains a separate decision.

## Main synchronization · 2026-12-09

Merged main `5a5c8aa` into the PR branch after PR #4 changed the README introduction. The resolved README retains main's description-first structure and Project status section, together with PR #3's implemented-prototype status and commands. Runtime/content/lockfile inputs are unchanged by this merge.

The Ubuntu 24.04 follow-up installed Chromium successfully, then `verify:browser` failed waiting for fresh deterministic-render pages to finish their first frames (30s timeout, job `146743558097`). Six preceding browser scenarios passed; `verify:journey` did not run. This is a distinct failure from the old Ubuntu 26.04 dependency error. Browser verification is being corrected and rerun before dependent implementation or merge; see [CI-RUNNER.md](../verification/CI-RUNNER.md).

## Post-merge CI follow-up · 2026-12-09 ICT

PR #3 is merged as `227d217`; its README conflict resolution is already in main. The [merged-main run](https://github.com/batman-begun/AI-bros-radar/actions/runs/48226792621/job/148040392074) passed source tests and browser installation, then timed out at `locator.focus` before the third baseline scenario finished. This is in addition to the earlier fresh-page frame timeout, not proof that the old browser fix reached hosted CI.

The follow-up waits for actual rendered frames before input, with a bounded 120-second software-rendering allowance in both browser harnesses. Timeline reversal waits for a frame instead of a fixed delay; journey selection also waits for the camera/reader projection before measuring waypoint visibility. Deterministic pixel coverage still rebuilds the whole scene in two fresh documents, now sequentially in one tab so another WebGL scene is not left rendering. A source test also compares independently rebuilt celestial geometry, indices, colors, transforms, texture data and diagnostics. The first hosted run passed all baseline browser scenarios but exceeded the workflow's 20-minute maximum during the journey suite; the follow-up raises that job limit to 45 minutes. Runtime, content, runner, Node and Playwright versions stay unchanged. Current verification and the next hosted run are recorded in [CI-RUNNER.md](../verification/CI-RUNNER.md).

## Previous implementation evidence · accepted first slice

FIRST SLICE COMPLETE; OWNER APPROVED ALL VISUALS INCLUDING THE RECEIVER ON 2026-12-06 AND EXPLICITLY REQUESTED MERGE. [PR #1](https://github.com/batman-begun/AI-bros-radar/pull/1) carries the implementation and approval record. Production deployment and public repository/reference distribution remain separate decisions.

The receiver refinement followed the owner's feedback on wall thickness, concavity and material. The owner has now approved that implemented result against the portrait sample. At that receiver-refinement milestone, scope was limited to the receiver and the surrounding composition was fixed. The newer EXPERIENCE.md now authorizes celestial/camera/navigation evolution while preserving the accepted observatory geometry/materials and its home-view craft.

`src/receiver.ts` now builds each hinged sector as a closed normal-offset solid. The inner profile cups more strongly toward the aperture; the wall retains actual normal thickness at the steep rim. The edge has angular fractures, a thin rolled glaze band and a separate porous fired-ceramic core. Receiver-only glaze/bisque materials replace the shared generic ceramic on this object. Inner crazing is broader/angular with a smoother clearcoat response; inlay curves sit nearly flush and follow the true curved surface. The shell opens at a more revealing pitch while matrix compensation preserves the accepted crystal/coil world transform. The removed decorative rim blocks' 126 random draws are retained so the terrain/vegetation stream stays fixed.

[Focused sample/before/after/side comparison](../verification/receiver-review.html), [front raw frame](../verification/captures/receiver-detail.png), [oblique raw frame](../verification/captures/receiver-profile.png), [full portrait](../verification/captures/sample-match.png), [gesture](../verification/captures/gesture.mp4), [verification and limits](../verification/REPORT.md).

Build, 15 source/content/artifact/geometry/material tests and 10 browser scenarios pass locally. Tests cover closed manifold sectors, outward winding, aperture normals, real normal gauge, concavity, glaze/core roughness separation, fixed crystal/coil world pose and reversible actual transforms. A buffer/matrix/instance comparison of the 32 non-receiver meshes with the preceding revision matched exactly. Source digest and capture timing are recorded in the report/metadata. Physical devices, Safari and assistive technology remain unverified; hosted CI/branch protection remain unconfigured.

Continuation check · 2026-12-06 ICT: the interrupted run had already pushed receiver commit `e96d78e7edc4e86c40c09df9bf9f43767d712658`. A fresh production build, all 15 tests and all 10 browser scenarios passed against that exact source; capture SHA-256 still matches. The PR description was the outstanding delivery item. This continuation changes only the verification/handoff record and completes the existing PR handoff.

Next: follow the current interactive-journey sequence in [NEXT.md](NEXT.md), using [EXPERIENCE.md](../intent/EXPERIENCE.md) as the implementation and acceptance brief. Earlier evidence above concerns the first slice only.
