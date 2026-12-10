# Research discovery · 2026-12-10 ICT

This slice implements step 3 of [the owner-aligned delivery sequence](../state/NEXT.md) on `feature/research-discovery`, based on merged main `9aac7eb` (PR #7, hosted `verify` passed). Owner visual/experience/editorial acceptance and release remain separate decisions. Source identity and capture environment are recorded in [discovery-results.json](captures/discovery-results.json); [the review gallery](discovery-review.html) links the raw PNGs.

## Delivered behavior

- `/tra-cuu/` contains every real finding, its claim/evidence status, source-check date, Radar membership, article/update-history links and a stable spatial destination. The list and dated run links are generated HTML. DEMO fixtures remain in the observatory and their separate article routes.
- JavaScript adds Vietnamese search (with or without accents, case-insensitive, all words in any order) across title, claim, status, source labels and article sections. Labelled keyword/run controls submit through a native form. The count is announced as a status, empty results are explicit and reset restores all findings/focus.
- `?q=...&run=...` shares the submitted search. A submitted change creates a history entry; native Back/Forward, reload and return from an article restore both filters/results. Unknown run parameters safely show all runs. Without JavaScript, query parameters do not hide content; the form stays hidden and the complete list remains readable.
- `/radar/topgit-radar-report-20261105/` and `/radar/topgit-radar-report-20261103/` show the two already-verified finding occurrences. Each links to its article, original report and prefiltered library view. The page explicitly describes a partial report mapping. Existing Drive links may require login; their public sharing has not been verified.
- Articles now have dated source-check/editorial update notes. A history link resolves directly to a stable article fragment. The 3D sheet uses the same updates instead of its outdated claim that no Radar reconciliation exists. These notes do not claim fresh source checks, new Radar occurrences or experiments.

## Data and implementation boundaries

`content/entries.json` remains the single editorial source. No additional Drive report or digest was imported. The full ten-report reconciliation remains internal; only the two occurrence metadata records already present in PR #7 produce run pages. Media findings retain unknown historical membership and untested pipeline status. The 4 December digest remains `NOT_LOGGED`.

Run URLs derive from stable source IDs, not calendar dates. Generation rejects conflicting metadata for one ID, duplicate finding occurrences and normalized route collisions. Checks cover two distinct runs on the same day, shared findings across runs and invalid update dates/order. Vite inputs use the same derived run collection, so adding reviewed content generates its own routes/counts. Update dates and checked dates remain independent of run dates.

Discovery has a separate small script (~1.35 kB before gzip, ~0.74 kB gzip in this build). Browser checks confirm it requests no scene chunk, external assets or backend. The accepted observatory geometry, materials and camera/gesture implementation are unchanged. The pre-existing ~651 kB lazy 3D scene chunk warning remains; this slice makes no new mobile rendering-performance claim.

## Verification

Environment: macOS arm64, Node 26.15.0, installed Chrome 159.0.8154.59. Browser commands use `NEPGAP_BROWSER=chrome` because the local packaged Playwright Chromium installation is incomplete. Hosted CI uses the pinned Playwright Chromium with Ubuntu 24.04/Node 22.

| Command | Local result |
| --- | --- |
| `npm test` | Build and all 25 source/data/geometry/material/navigation tests pass. |
| `NEPGAP_BROWSER=chrome npm run capture:discovery` | All 8 discovery scenarios pass; captures at 390×844 and 1440×1000. |
| `NEPGAP_BROWSER=chrome npm run verify:browser` | All 10 baseline scenarios pass. |
| `NEPGAP_BROWSER=chrome npm run verify:journey` | All 25 journey scenarios pass, including native article Back, gestures and context loss. |

Discovery browser coverage includes JavaScript disabled, keyboard form submission, Vietnamese normalization, query sharing/reload, empty/reset states, run versus unknown membership, native Back/Forward and article return, invalid run parameters, static run/article history links, overflow and no remote/scene requests or browser exceptions. The GitHub workflow now also runs `verify:discovery` and uploads its result JSON with the existing browser evidence.

Clean clone verified from source commit `153d94970f837761fbac789ca1bb4672e3aa36ad`: `npm ci` installed 33 packages (audit: zero vulnerabilities), `npm run build --offline` passed, and `git diff --exit-code` confirmed generated tracked source stayed unchanged. All 22 files in dist are byte-identical to the locally verified build. [Clean-build evidence](captures/discovery-clean-build.json) records Node/npm and the artifact manifest digest.

The runtime/content/build inputs used by these captures are in source commit `153d94970f837761fbac789ca1bb4672e3aa36ad`. Their combined SHA-256 is `710461ab81b4f3c50a7f97e9526c8894e71b6d4124116d016416968effe70a99`; the capture metadata lists the hashed paths. Its `baseRevision` is the pre-implementation main revision from which the captures were made. Subsequent evidence/handoff commits do not alter those inputs. Local verification is complete; hosted results are tracked separately on the review PR.

## Remaining acceptance and next

These screenshots and mobile viewport checks are desktop emulation. Physical phones, Safari, screen readers and real touch keyboards remain unverified. No new 3D performance recording or flight video is needed for this text/discovery slice; previous spatial evidence stays in [INTERACTIVE.md](INTERACTIVE.md). No production deployment occurred.

Continue the existing sequence with reviewed, idempotent intake for remaining reports, then canonical/share metadata, sitemap and RSS once a public site origin is chosen. Preserve the report/finding/source distinctions and owner review before publication. See [NEXT.md](../state/NEXT.md).
