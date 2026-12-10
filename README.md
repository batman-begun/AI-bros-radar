# Nếp Gấp

A Vietnamese AI research atlas explored through a miniature observatory. Open a finding directly or rewind its trail to the evidence.

## Project status

**Current implementation brief · 2026-12-07 ICT:** [Interactive research observatory](intent/EXPERIENCE.md). The owner aligned on satellite/nebula idea waypoints, cross-system visual journeys and full focus-aware rotation/zoom/navigation. Start there, then [current assignment](state/STATUS.md) and [delivery sequence](state/NEXT.md). The spatial prototype, agent/media research and discovery UI are merged through PR #8 (`45323cc`). The current `feature/full-radar-sites` slice imports all ten original Radar reports with full-text search and prepares the static project for ChatGPT Sites. Owner visual/experience/editorial acceptance remains separate. See [prototype evidence](verification/INTERACTIVE.md).

The current scene follows the owner-approved fantasy observatory reference: fractured ceramic, amethyst and aged copper above layered earth, moss and quiet ceramic witnesses, beneath procedural planets and a luminous sky. All visual assets are generated from deterministic source code.

The current portrait sample is the required floor for geometry, surface, colour and physical roughness; see the [matched render and close-ups](verification/celestial-review.html). The owner approved the implemented visuals, including the refined receiver, on 2026-12-06. This is the accepted visual baseline.

First slice implemented; **owner visual acceptance recorded on 2026-12-06**, with PR #1 explicitly authorized for merge. The owner will deploy through **ChatGPT Sites**; [Sites project handoff](harness/SITES.md) records the supported project manifest, build/output contract and review flow. See the [proposed next steps](state/NEXT.md). Start with [assignment](state/STATUS.md), [verification](verification/REPORT.md), and [architecture](harness/CONTROLS.md).

## Run from a clone

Node 22.12+ and npm. Verified with Node 26.14.0 / npm 11.21.3 on macOS arm64.

```sh
npm ci
npm run dev
```

No `.env`, API key, fonts, downloaded models or scene media are needed. After dependencies are installed, page generation and build run offline.

```sh
npm test             # builds first; checks source, content and dist
npm run build        # dist/ is the deployable static artifact
npm run preview
```

Stable HTML routes (readable with JavaScript disabled):

- `/bai/skill-co-thuc-su-giup-agent/`
- `/bai/cham-hai-luot-chay/`
- `/bai/remotion-composition-thong-so-canh/`
- `/bai/ffmpeg-concat-hop-dong-stream/`
- `/tra-cuu/` — complete research list; JavaScript adds accent-insensitive search and shareable filters
- `/radar/topgit-radar-report-20261105/` and `/radar/topgit-radar-report-20261103/` — original finding links remain stable
- `/radar/topgit-radar-report-20261031-2203/` and `/radar/topgit-radar-report-20261031-2213/` — distinct same-day reports; all ten reports are listed in `/tra-cuu/#dated-runs`

Choose a suggested question, select a planetary system or use the named idea list. Satellites and nebula waypoints open a reading sheet with an explained next step, evidence and a static article. `?point=nebula-contract&journey=media` shares a selected destination; native Back from an article restores its camera and journey. Four prototype findings have explicit DEMO labels and separate `/thu-nghiem/` routes; they are not Radar research.

Drag the yellow trail at home to scrub physical animation, drag the scene background to orbit the current focus, pinch or wheel to zoom. The slider supports arrows, Home and End; focus the scene for arrow orbit and +/− zoom. Replay switches between endpoints with reduced motion enabled. Article scrolling and browser Back remain native.

## Radar report archive

The ten complete `TOPGIT_*` research reports in the [owner-provided Drive folder](https://drive.google.com/drive/folders/1QZSEvM8eyTWkSH6MdpnFUQIc8iGPaBpx) are versioned under `content/reports/`. `content/radar-reports.json` records their exact export-byte checksums, source identities and original report timestamps. The recursive four-folder inventory distinguishes research reports from operational indexes/state/UAT records. Both 31 October runs remain distinct. The absent 4 December digest is not invented.

`/tra-cuu/` searches full reports as well as curated findings. Report snapshots are independent of later editorial findings, and historical claims retain their original evidence limits. Reading the imported report body does not require Drive, JavaScript or WebGL.

`npm run sync:radar` explicitly refreshes the public Drive snapshot. It is a source-maintenance command, **not part of build or deployment**. Review the resulting source diff before publishing. Unchanged input produces no import diff; unavailable or paginated listings fail rather than certify an incomplete archive. After dependencies are installed, builds use only the committed snapshots and work offline.

## ChatGPT Sites

Import this repository as an existing project in Sites, install with `npm ci`, build with `npm run build`, and use the complete `dist/` static artifact. `.openai/hosting.json` starts without a provisioned project ID or database/object-storage bindings. See [harness/SITES.md](harness/SITES.md) for a ready-to-use Sites prompt, validation, audience selection and saved-version rollback. Sites will assign its own hosted linkage and URL; this repository has no placeholder domain or separate deployment service.

## Reproduce evidence

```sh
npx playwright install chromium
npm run verify:browser    # against built dist
npm run capture           # mobile, desktop, close-up, frame samples
npm run record            # existing physical gesture video; requires ffmpeg on PATH
npm run verify:journey    # spatial navigation, touch, reading and history
npm run capture:journey   # current prototype screenshots + sustained timing
npm run record:journey    # uninterrupted cross-region recording; requires ffmpeg
npm run verify:discovery  # finding/report search, full text, history and no-JS
npm run capture:discovery # same checks plus current archive screenshots
npm run verify:sites      # strict static-host routes, links, assets and Sites manifest
```

On a machine with Google Chrome already installed, use `NEPGAP_BROWSER=chrome npm run verify:browser` (likewise for all browser/capture/record scripts). These optional browser checks need a browser binary; the application itself does not. See [evidence and limits](verification/REPORT.md).

All scene meshes, materials, surface maps, glyphs and motion come from deterministic code. The private owner reference in `workspace/` is never copied to `public/` or `dist/`; the dev server also denies access to it. [Internal comparison](verification/comparison.html) uses relative local paths and belongs only in this private development repository.
