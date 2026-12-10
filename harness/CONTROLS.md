# Implementation contract

Current scope: [interactive research journey](../intent/EXPERIENCE.md), owner-aligned 2026-12-07 ICT. That brief supersedes fixed observatory focus/camera-relative celestial staging for the next slice. Keep physical animation reversible, but give spatial navigation its own focus/camera state. Findings/runs/journeys and HTML routes remain independent of rendering. Historical architecture below describes the accepted first slice.

Suggested stack: Node 22.12+, Vite, TypeScript and Three.js. Adopt a lockfile in the first implementation and document exact tool versions. Planned commands: npm ci, npm run dev, npm test and npm run build. T3code adds and exercises these scripts before reporting a working build.

Use static article routes sourced from versioned editorial content. Each entry carries slug, title, claim, checked date, source URLs, evidence status and explicit relations. Validate unique slugs and relation targets. Generate HTML first. Lazily mount the renderer and preserve content on WebGL loss. Keep articles independent of scene imports. Renderer owns geometry, lighting and adaptive resolution. A single normalized timeline drives trail, dent, stool and fold in both directions. Switch portal views with matched camera transforms. Never intercept normal article scrolling.

Inspect dependencies, retain upstream notices, use only public-safe assets in dist. PR checks and branch protection are not configured. On approved release record host, revision, smoke URLs and previous working artifact for rollback.


## Code-only visual and media pipeline

Use Three.js geometry and meshes for every object, including rounded organic forms, tapered silhouettes, bevels, seams, sculpted dents and small props. Combine geometry with layered MeshStandard/Physical materials, roughness variation, procedural canvas or shader textures, baked-looking vertex color, ambient occlusion where supported, soft area-like key/fill/rim lighting, contact shadows, calibrated camera, depth staging and restrained color design. Build the detailed clay imp from assembled low-frequency forms with articulated pose and readable face; refine close-up surfaces with code-generated noise and tool-mark geometry. Avoid primitive-only blockouts, flat unlit surfaces, default material gray, noisy random detail and external image maps. Procedural randomness must use a fixed seed.

Create particle paths, chamber folds, detector response, clay dents, character motion and transitions from one normalized timeline value in [0,1]. All animated properties derive from that value so dragging backward, interruption and replay reproduce the same state. Prefer analytic curves, splines, easing functions, parametric geometry and shader uniforms over baked media. Generate diagrams and any sound with code if needed. No model-generated assets, API calls, hosted generation endpoints, downloaded stock media or hand-authored raster art in runtime or build inputs. External fonts or code libraries must be declared dependencies and must not carry the visual scene itself. A clean build must run offline after dependencies are installed.

Implement in visual passes: silhouette and camera; large forms and material response; grounded light and shadows; character anatomy and facial read; fine sculpting; motion and interaction; adaptive performance. Capture the static clay scene before advancing interactions. Use the owner reference locally to compare overall craft, framing, color harmony and shadow quality. Never bundle the reference image into the public build or public content. Log all added visual dependencies and licenses.
## Implemented first slice

Toolchain is pinned in package-lock.json. Verified Node 26.14.0 / npm 11.21.3; minimum Node 22.12.0. `npm ci`, `npm run dev`, `npm test` (builds first), `npm run build`, `npm run preview`; optional `npm run verify:browser`, `npm run capture`, `npm run record`. The latter needs ffmpeg; browser commands need `npx playwright install chromium` or `NEPGAP_BROWSER=chrome` with local Chrome. No model key or media download is required by build/runtime.

- `content/entries.json`: versioned editorial facts, sources, evidence status, dated checks and relations.
- `scripts/editorial.mjs`: graph validation; `scripts/pages.mjs`: deterministic standalone HTML generation. Generated root/article HTML is committed and regenerated on dev/build. `vite.config.ts` declares all article entries explicitly.
- `src/main.ts`: lazy scene mount, native range, pointer ownership, scrub/orbit/pinch transitions, keyboard and portal controls. Links and article scrolling remain native. Session storage restores scene timeline when returning from an article.
- `src/scene.ts`: original deterministic meshes, clay surface generation, key/fill lighting, contact shadows, calibrated camera, adaptive DPR and diagnostics. No external image maps or fonts.
- `src/timeline.ts`: normalized input and analytic fold responses. Camera, trail, dent, figure, stool and plates derive from that input each frame; no physics integration to accumulate reverse drift.
- `src/matrix/`: unmodified MPL glyph-field and morph modules pinned to Binary Living Matrix `2a43fbecd51692c49567f725d55ee2cf06b6c373`. Corresponding source and full notices ship in `public/source/` and `public/licenses/`.
- `public/`: only notices/source/license text; Vite output includes no raster, model, video, reference or editorial working record. The Three.js MIT notice is retained. Dev server denies `workspace/` and `verification/`.

WOMAN breathes in the instrument window; OCEAN shows dated entry context, BRAIN describes the curated evaluation relation. Portal camera coordinates are shared, preventing a view-switch jump. Full historical run indexing remains the next milestone.

## Semi-real art revision

`src/surfaces.ts` makes fixed-coordinate albedo, roughness and micro-bump maps for seven physical finishes; no image files or remote inputs. `src/creature.ts` uses smooth unions of anatomical volumes and tapered sweeps, polygonized by Three.js MarchingCubes, for a continuous skin envelope with separate horns, eyes and claws. `src/cinematic.ts` owns a code-built RoomEnvironment/PMREM reflection map, directional lighting, seeded GTAO denoising, restrained bloom, 4-sample HDR targets and display conversion. All addons come from the existing Three.js MIT dependency; no new dependency was added.

Shadows update once when normalized scene state changes, then reuse the map while orbiting or breathing glyphs. Desktop AO uses 72% linear resolution; the beauty target retains its multisampling and full resolution. DPR adapts on sustained slow frames. Diagnostics distinguish the static mesh/triangle budget from renderer submissions across all passes. The original surface/material and creature instructions must be read with the owner's newer semi-real direction in knowledge/INDEX.md.

## Current observatory rebuild · 2026-12-06

Read the current owner direction in knowledge/INDEX.md before the historical detector/imp instructions above. `src/diorama.ts` now owns the mineral strata, architectural foundation, concave fractured receiver, crystal/copper core, ceramic witnesses, vegetation and reversible moving groups. `src/sculpt.ts` provides seeded relief, irregular solids and material-based batching. Static geometry is baked only within its own parent group; terrain batching excludes particle/dent and never flattens shell/witness/stool pivots. Small inclusions use a lower geometry detail level than the large rocks. `src/scene.ts` retains the shared camera, portals, glyph canvas, interaction projection and adaptive renderer; diagnostics include actual moving-object poses for reversal verification. `src/creature.ts` is historical, unused source from the superseded art pass.

The Three.js MIT geometry utilities are part of the existing pinned dependency; no new dependency or media asset was added. Build stays offline after dependency installation. Current captures and source digests include diorama.ts/sculpt.ts instead of the unused creature. See verification/REPORT.md for actual checks and performance limits.

## Celestial material/sculpt pass · 2026-12-06

The current quality floor is the attached portrait sample in workspace/INDEX.md. `src/sculpt.ts` tessellates major extrusions before normal-directed displacement, builds irregular closed paving slabs and the thick closed peeled lip, wraps the front wall onto a true conical profile, and uses a 3D mineral-cell field for large-rock relief/exposed edges. The receiver's inner-surface winding is tested directly. Material-based batching still excludes every independent moving pivot.

`src/surfaces.ts` generates shared 1024² albedo, roughness and height DataTextures for each finish. A physical-material shader samples them triplanarly in model units, including the already-baked transforms of static batches. It derives view normals using unnormalized surface derivatives so relief does not fade away with camera distance. Oxidation affects colour, roughness and metalness separately; ceramic crazing, mineral pores and earth striations have different distributions. Channels are clamped before conversion to 8-bit values. Shared scalar fields avoid recomputing cell distances per finish, and are released after the material atlas has been made. No bitmap or external texture enters the pipeline.

`src/cosmos.ts` supplies actual sphere/ring/moon meshes and deterministic procedural planet bands; points and analytic shaders form the sky, spiral dust and nebula. This celestial stage is camera-relative art direction, not an orbital simulation, and hides during close inspection. `src/scene.ts` now offers `inspect("receiver" | "terrain" | null)` for clean evidence captures, alongside the existing pinch/keyboard zoom and reset. Rendering uses ACES output and filtered VSM shadows, GTAO and restrained bloom. The added geometry modifiers/utilities all belong to the existing pinned Three.js MIT dependency.

`npm run capture` now also writes clean receiver/terrain details and sample-match.png at 1080×1920; those PNGs come directly from the canvas without HTML controls. `npm run record` scrolls the timeline into view before trusted dragging under the taller portrait composition. The reference is excluded from build/runtime as before.

## Focused receiver refinement · 2026-12-06

`src/receiver.ts` now constructs each independently hinged sector as a closed normal-offset solid: a cupped spherical-derived inner profile, a variable normal-gauge outer skin, a rolled/chipped rim with glaze/core/back material bands and closed radial fracture faces. Avoid recreating wall thickness as a constant axial Z offset; that becomes thin at steep walls. All parts share exact boundary samples. Unit tests weld positions to verify two incident triangles per edge, positive signed volume, valid aperture normals, curvature and real normal thickness.

`glaze` and `bisque` are receiver-only finishes in src/surfaces.ts. Existing finishes remain unchanged. The inner glaze has broader angular crazing, lower roughness and a clearcoat; the exposed fired core has a separate porous height/roughness field. Inlay curves follow the exact new inner profile and sit almost flush. Preserve the crystal/coil world transform with the shell-frame compensation when adjusting receiver pitch. The old decorative rim blocks were removed while retaining their 126 random draws, so the accepted vegetation/terrain stream remains unchanged.

`npm run capture` adds receiver-profile.png and includes receiver.ts in the source digest. receiver-review.html compares untouched pixel crops of the sample, previous render, current front and oblique view. Crops use sips --cropToHeightWidth H W --cropOffset Y X on macOS for evidence only; they are not application inputs. Raw full-frame captures remain committed and usable on any platform.

## Interactive spatial prototype · 2026-12-07

`src/cosmos.ts` now fixes the portrait-led celestial layout in world coordinates. Only distant sky scattering follows the camera. All three systems have selected satellite meshes; the nebula is a seeded 1,600-point volume with soft procedural point sprites. Resize changes camera framing, never finding locations. Region framing widens on narrow viewports to keep the satellites reachable. Local space views skip the observatory contact-AO pass; the accepted home/receiver/terrain views retain it. Observatory geometry, surface generation and moving pivots are unchanged.

`src/navigation.ts` owns target, orbit, distance, bounded zoom, interruptible travel and validated snapshots. `src/exploration.ts` owns finding/journey selection, previous-point snapshots, non-overlapping projected HTML labels and the reading sheet. It records selection in the URL and optional history/session state, restores native article Back, and leaves text scrolling outside the canvas gesture handler. The physical timeline/glyph modes retain their original roles. `src/main.ts` distinguishes taps, drags, trail scrubbing, multi-touch and cancellation; wheel/keyboard have focus-aware equivalents.

`content/entries.json` remains the two real editorial findings. `content/demo-findings.json` is a separate, explicitly labelled prototype corpus. `content/exploration.json` maps stable finding IDs to anchors and curates journeys with explicit relationship endpoints/reasons; no planet is an industry taxonomy. `scripts/editorial.mjs` rejects missing/duplicate identities, unsupported research links and unmarked demo bridges before generating HTML. Vite inputs and counts derive from content, including static `/thu-nghiem/` demo pages. Run dates have not been inferred from source-check dates; archive import is a later slice.

`npm run verify:journey`, `capture:journey` and `record:journey` add navigation checks/evidence without replacing first-slice geometry/material checks or its captures. Both browser suites target built `dist`. GitHub Actions performs a clean dependency install, build/tests and both Chromium suites. See verification/INTERACTIVE.md for actual results and device gaps.

## Research discovery · 2026-12-10

`/tra-cuu/` is a standalone static research list with optional `src/discovery.ts` search/filter enhancement. It has no scene import. Query/run filters are URL state; submitted changes and native Back/Forward restore the visible list. Without JavaScript all findings remain readable. `src/discovery-model.ts` normalizes Vietnamese search text.

`scripts/discovery.mjs` derives run records/paths and article update-history HTML from `content/entries.json`. Both page generation and Vite use those run identities. `scripts/editorial.mjs` checks dates, update ordering, run metadata consistency, repeated occurrences and route collisions before emitting pages. A finding can belong to several runs without duplicate articles; dates do not define run identity. The current two run pages use only occurrence metadata already reviewed in PR #7, not a full archive import.

Run `npm run verify:discovery` against built dist, or `npm run capture:discovery` to run those checks and write desktop/mobile PNGs. Add `NEPGAP_BROWSER=chrome` for an installed Chrome channel. See verification/DISCOVERY.md and verification/discovery-review.html. GitHub Actions includes this suite alongside existing browser and journey checks.

## Complete report archive and Sites · 2026-12-10

`content/radar-reports.json` and exact UTF-8 exports under `content/reports/` are the offline source for all ten report pages. `scripts/reports.mjs` verifies export-byte checksums/provenance before generation. `collectRuns(entries, reports)` in scripts/discovery.mjs merges full reports with existing editorial occurrences and preserves stable routes. The library searches report bodies without loading the 3D renderer. `scripts/sync-radar.mjs` recursively inventories the public source folder, distinguishes research reports from supporting records, and refreshes exports only when explicitly run with `npm run sync:radar`; the production build never invokes it.

The owner chose ChatGPT Sites for all deployment. Read [SITES.md](SITES.md) for the official-documentation-based local-project handoff. `.openai/hosting.json` starts with null D1/R2 bindings and no provisioned project ID. `npm run verify:sites` checks the generated static artifact on a plain file host, without SPA fallback or backend services. The workflow runs this check alongside source and browser suites. A successful hosted Sites saved-version build and production smoke check remain separate from local static validation.
