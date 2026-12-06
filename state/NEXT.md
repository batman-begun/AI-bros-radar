# Proposed next steps · 2026-12-06

Requested by the owner alongside visual approval and authorization to merge PR #1. This is a proposed sequence, not a claim that later implementation or production deployment has begun. The accepted scene stays fixed except for measured compatibility/performance fixes that preserve its appearance.

## Next proposed PR: repeatable verification and delivery readiness

Purpose: make the accepted first slice a reproducible baseline before growing the product.

- Add CI from a clean checkout: locked dependency install, production build, all source/content/artifact tests and browser scenarios. Keep the private reference and development captures outside the deployed artifact; retain license/source notices.
- Record first-load/atlas-creation time, memory and sustained interaction performance on available real iOS/Safari and Android/Chrome devices. Existing desktop emulation timings are not handset evidence. Leave unavailable devices explicitly untested; do not invent measurements or delay the CI deliverable indefinitely.
- Fix demonstrated compatibility/performance defects within the accepted visual baseline. Set numerical budgets from those actual measurements; avoid unsupported targets or a visual redesign.
- Prepare a static deployment/rollback runbook and smoke routes. Host, domain and production publication remain owner decisions; preparing an artifact does not deploy it.

Done: CI passes on the PR; a clean clone reproduces the build; device evidence/gaps and the deployable artifact boundaries are documented; current appearance, gestures and JS-disabled articles remain intact.

## Following PR: historical research and a real OCEAN archive

Purpose: move from two seed articles to the dated research atlas described in intent/INTENT.md.

- Reconcile the research inventory in intent/CONTEXT.md with the original records before import. Preserve distinct source timestamps, including same-day runs and explicitly unlogged records.
- Version a run/source/claim schema in the repository with stable IDs, source timestamps, checked dates, evidence status, source provenance and explicit article relations. Deduplicate claims without discarding the separate records that reported them.
- Import a small reviewable batch first. Recheck primary sources and separate candidate findings from editorially publishable entries; a scheduled research run is not automatic publication.
- Back OCEAN with dated run navigation and standalone shareable HTML routes. Preserve the existing direct-article/Back behavior and keep reading independent of WebGL.

Done: the agreed initial batch has validated IDs/relations and provenance; repeat import is idempotent; dated archive and direct article links work without the scene or JavaScript. Further ingestion requires editorial review of the first batch.

## Following PR: discovery and distribution

- Generate a small search index and filters from versioned content; keep the underlying article/archive HTML independently readable.
- Drive BRAIN relations from the actual curated content graph, with readable explanations and links.
- Add canonical/share metadata, sitemap and RSS derived from the same content source. Validate stable URLs, dates, feed entries and duplicate handling.

Done: a reader can find an earlier result, follow its evidence/relation and subscribe or share a stable route without depending on the 3D scene.

## Publication decision

After host/domain authorization, deploy the static artifact, run live article/asset/fallback smoke checks, and record the exact deployed revision, smoke URLs and rollback artifact. Approval of the visuals and merging PR #1 do not by themselves publish the site or the private development repository/reference images.

## Scope boundary

No scene redesign, model-generated assets, authentication system, general database/backend, automatic public ingestion or generation endpoint is required by this plan. Revisit architecture only when a concrete content or delivery requirement needs it. Order and scope remain the owner's to select; the recommendation is to start with the verification/readiness PR.
