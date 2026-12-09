# PR #3 and post-merge browser verification

Requested 2026-12-07 ICT: change only the workflow runner from `ubuntu-latest` to `ubuntu-24.04`. Keep Node 22, Playwright 1.57.0, the lockfile, test source and commands unchanged. Documentation records this controlled change; runtime/capture inputs remain unchanged.

## Previous hosted failure

Source head: `51efa257fe65abfbca1d72fcf58c7bdc68ccedeb`.
[Failed job](https://github.com/batman-begun/AI-bros-radar/actions/runs/47808945028/job/146594062249).

All 20 source tests passed. The next command, `npx playwright install --with-deps chromium`, exited 1 before either browser suite ran:

```text
2026-12-07T11:20:00.2474389Z BEWARE: your OS is not officially supported by Playwright; installing dependencies for ubuntu26.04-x64 as a fallback.
2026-12-07T11:20:00.2477194Z Cannot install dependencies for ubuntu26.04-x64 with Playwright 1.57.0!
2026-12-07T11:20:00.2566112Z Failed to install browsers
2026-12-07T11:20:00.2566792Z Error: ERROR: Playwright does not support chromium on ubuntu26.04-x64
2026-12-07T11:20:00.2803093Z ##[error]Process completed with exit code 1.
```

## Pinned-runner failure

Commit `d1cb542` changed only the workflow runner to `ubuntu-24.04`; Node stayed 22 and `@playwright/test`, `playwright` and `playwright-core` stayed at 1.57.0. Chromium 143 installed successfully. The [runner-only job](https://github.com/batman-begun/AI-bros-radar/actions/runs/47852207135/job/146743558097) then timed out waiting for a new reduced-motion page to exceed four recorded frames. Six preceding browser scenarios passed; `verify:journey` did not run.

## Merged-main failure · 2026-12-09 ICT

PR #3 was merged by the owner as `227d217`. Both its [last branch job](https://github.com/batman-begun/AI-bros-radar/actions/runs/48226047199/job/148037886002) and the [merged-main job](https://github.com/batman-begun/AI-bros-radar/actions/runs/48226792621/job/148040392074) passed source tests and Chromium installation, then failed earlier in the browser suite. The merged-main excerpt is:

```text
2026-12-09T04:13:59.2104652Z PASS all direct article URLs work without JavaScript
2026-12-09T04:13:59.4487625Z PASS WebGL unavailable preserves home content and direct articles
2026-12-09T04:14:37.2399654Z locator.focus: Timeout 30000ms exceeded.
  - waiting for locator('#timeline')
  - locator resolved to <input ... id="timeline" .../>
  at verification/browser.mjs:78:36
2026-12-09T04:14:37.2584812Z ##[error]Process completed with exit code 1.
```

The `verify:browser` step failed; `verify:journey` was skipped. Uploading the committed result JSON files at the end of a failed job does not prove those suites ran successfully.

## Verification-only follow-up

Branch: `fix/browser-ci-readiness`. Both harnesses bring the scene into view and wait for rendered frames before interaction, rather than treating `window.nepGap` plus a fixed delay as rendering readiness. Startup and actions have a bounded 120-second allowance for software rendering. The focus timeout is consistent with the first render still occupying the page; hosted confirmation is required before attributing it conclusively to shader compilation.

Timeline pose comparisons now wait for a scene frame rather than 60 milliseconds. Journey selection waits for the camera/reader projection to render before measuring waypoint visibility; the first rerun exposed that the selection ID alone could become ready before the projection. Pixel determinism still compares two independently rebuilt scenes in fresh reduced-motion documents. Navigating sequentially in one tab releases the preceding document instead of leaving a separate scene rendering during each rebuild. A source test additionally compares repeated celestial geometry, indices, colors, transforms, texture data and diagnostics. No runtime, editorial content, workflow, lockfile or dependency version changes are included.

Local verification passed on Node 26.14.0 / npm 11.21.3:

- `npm test`: production build and all 21 source tests passed.
- `NEPGAP_BROWSER=chrome npm run verify:browser`: all 10 scenarios passed.
- `NEPGAP_BROWSER=chrome npm run verify:journey`: all 23 scenarios passed, including mobile/desktop waypoint visibility after the selection-wait fix.
- Prettier checks for the changed scripts/tests and `git diff --check` passed.

Both browser suites used Chrome 159.0.8154.59. The cached Playwright Chromium was incomplete (missing the macOS framework); a separate temporary installation stalled after reporting 100% downloaded and was stopped after four minutes. Local browser results therefore use installed Chrome, not the hosted Chromium 143 build.

### First hosted run · 526aec0

Hosted Ubuntu 24.04 / Node 22 installed Playwright Chromium 143, passed `npm test`, and passed all 10 `verify:browser` scenarios in both the [PR job](https://github.com/batman-begun/AI-bros-radar/actions/runs/48235307352/job/148068799886) and the [push job](https://github.com/batman-begun/AI-bros-radar/actions/runs/48235300364/job/148068775961). Baseline browser verification took 8m22s in the PR job and 11m39s in the push job. Both jobs were cancelled during `verify:journey` at the workflow's 20-minute limit; their check annotations explicitly state `The job has exceeded the maximum execution time of 20m0s`. No journey assertion had failed at cancellation. The PR log records all mobile checks and the first two desktop scenarios passing before cancellation. The follow-up raises `timeout-minutes` from 20 to 45 without changing runner, browser, Node or dependency versions.

Hosted confirmation of both suites remains pending the next push; Node 22, Chromium 143 and Ubuntu 24.04 are verified by the hosted run. Prototype-dependent implementation waits for both hosted steps to succeed. Owner visual acceptance and production release remain separate decisions.
