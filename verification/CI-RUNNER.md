# PR #3 · pinned runner verification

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

## Runner-only follow-up

The workflow diff is one line: `runs-on: ubuntu-24.04`. Node stays 22; `@playwright/test`, `playwright` and `playwright-core` remain locked to 1.57.0. Test commands are still `npm test`, `npm run verify:browser` and `npm run verify:journey`.

New hosted results are pending the push. Confirm both browser steps executed successfully using the new job's step conclusions and logs, rather than treating committed local result JSON files as proof of a hosted run. Prototype-dependent implementation remains on hold until this CI check passes. Owner visual/experience acceptance and merge remain separate.
