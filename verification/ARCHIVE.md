# Complete Radar archive and ChatGPT Sites preparation

2026-12-10 ICT · `feature/full-radar-sites`, based on merged main `45323cc` (PR #8). This implements the owner's explicit request to include all research reports in the Drive folder and prepare the existing project for Sites. The owner will import/save/deploy through ChatGPT Sites.

## Source completeness

The live recursive inventory covers four folders and 61 entries. All ten `TOPGIT_*` research reports were exported in full, with their exact Drive identities and report timestamps. [Intake record](../workspace/research/2026-12-10/INTAKE.md) lists every source/hash, the folder scope and the distinction between research reports and operational index/state/UAT records. A second live sync produced byte-identical exports, inventory and manifest.

`content/radar-reports.json` records byte lengths, SHA-256, original timestamp lines and source retrieval dates. `content/reports/*.txt` preserves the exact UTF-8 export bytes. `scripts/reports.mjs` checks hashes/provenance before build. The source text is HTML-escaped and HTTP(S) URLs are linked safely. No report HTML/script executes as source code.

There are ten complete static report pages and four curated article pages. Both 31 October reports remain separate and the original two run/article URLs are unchanged. Report availability no longer depends on whether a curated finding has been extracted. Existing agent occurrences, media's unknown Radar membership, demo labels and the missing digest's `NOT_LOGGED` state remain intact.

## Reading and search

`/tra-cuu/` searches title/content across both curated findings and full report bodies, with Vietnamese normalization and run filters. The result count distinguishes articles from reports. A run with no curated article still appears as a searchable report with a complete static body; it shows an explicit editorial status rather than a global empty-result message. Query/run URLs, reload and native Back/Forward remain supported.

Every report body was compared with the committed source text in no-JavaScript Chromium, including all original paragraphs and source URLs. No-JS readers see all report links and can read complete reports directly. Browser checks cover both October reports, a term appearing only in report content, an uncurated run, native Back and mobile overflow. This does not label historical research as newly reproduced evidence.

Screenshots are raw captures of built dist at 390×844 and 1440×1000. See [review gallery](archive-review.html) and [source digest/browser results](captures/archive-results.json). Report/source screenshots show viewport frames; the library/article captures show complete pages.

## Sites project preparation

Official Sites documentation was read directly on 2026-12-10. [harness/SITES.md](../harness/SITES.md) cites the relevant pages and gives the source-project build contract, manifest guidance, ready-to-use import/save-version prompt, smoke routes and saved-version rollback flow.

`.openai/hosting.json` starts with null D1/R2 bindings and no fake `project_id`. `npm ci` and `npm run build` produce the complete `dist/` static tree. The application requires no backend, credentials, data bindings or report-network access at runtime. Root-relative links are independent of the eventual Sites hostname. Build never invokes `sync:radar`.

`npm run verify:sites` serves dist through a plain static HTTP file handler with no SPA fallback. It verifies all generated page routes and local links, exact JS/CSS/license bytes, MIME types and a genuine 404 for unknown paths. This validates the static artifact contract, not an actual hosted Sites runtime or saved-version build. Sites provisioning/version acceptance and production smoke tests happen in the owner's account.

## Local verification

- `npm test`: build and all 29 source/data/geometry/material/navigation tests pass.
- `NEPGAP_BROWSER=chrome npm run capture:discovery`: all 10 current archive/discovery scenarios pass at mobile/desktop viewports; PNG evidence is in `captures/archive/`.
- `npm run verify:sites`: all three strict static-host/project-contract checks pass.
- `NEPGAP_BROWSER=chrome npm run verify:browser`: all 10 baseline scenarios pass.
- `NEPGAP_BROWSER=chrome npm run verify:journey`: all 25 journey scenarios pass.
- Clean-clone/offline artifact identity is recorded in the final handoff before PR delivery.

The workflow now also runs `verify:sites`; `verify:discovery` covers the complete archive. Hosted checks are separate from local results. The accepted observatory geometry/material/camera/gesture source is unchanged. Source-generated startup/rendering remains expensive and the existing ~651 kB scene-chunk warning remains; this archive slice adds no new 3D performance claim. Physical phones, Safari and assistive technology remain unverified.

No hosted project, Sites saved version or production deployment was created here. Canonical/share metadata and feeds should use the real origin assigned by Sites after the owner imports the project; no domain is invented.
