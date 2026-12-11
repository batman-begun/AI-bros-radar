# Deploy with ChatGPT Sites

Owner decision, 2026-12-10 ICT: hosting and deployment will use **Sites in ChatGPT**. This repository prepares the existing project for that workflow. No separate hosting service, backend, database, authentication system or deployment CLI is required by the application.

## Project contract

- Source root: this repository, containing `package.json` and `.openai/hosting.json`.
- Toolchain: Node 22.12+ and the committed npm lockfile.
- Install: `npm ci`.
- Build: `npm run build`.
- Static output: `dist/`, including nested `index.html` files and local JS/CSS chunks.
- Local checks: `npm test`, `npm run verify:sites`, then the browser suites documented in README.
- Runtime: browser HTML/CSS/JS/WebGL; article/report reading survives unavailable JavaScript/WebGL. The built site has no server process, runtime npm install, credentials, environment variables, data bindings or network-dependent report loading.
- Paths: root-relative URLs on the site's assigned origin. Keep the generated directory structure; `/bai/.../`, `/radar/.../` and `/tra-cuu/` are real static pages, not SPA routes requiring a wildcard rewrite.

`.openai/hosting.json` declares no D1/R2 bindings and starts without a `project_id`. The official Sites guide says Sites adds that ID when it provisions the local project. Keep the real linkage Sites writes; do not insert a fake project ID, deployment URL, environment value or secret in this manifest.

## Handoff prompt for Sites

Open this existing project from the ChatGPT desktop app, or provide its source through your Sites workflow. Use:

```text
Prepare this existing Nếp Gấp website for ChatGPT Sites.

Use the repository as the source project. Read AGENTS.md and harness/SITES.md.
Install with npm ci; build with npm run build. The generated dist directory is
this site's complete static artifact. Keep all nested HTML article/report routes,
the deterministic Three.js observatory, research source metadata and license notices.

The app needs no database, object storage, sign-in, secrets or API keys. All Radar
report snapshots are already versioned; do not fetch Drive or run sync:radar during
the production build. Keep workspace, verification, private references, node_modules
and Git data outside the deployed artifact.

Check compatibility with the Sites runtime, run npm run verify:sites, and save a
version for review. Report its source revision and any platform-required change.
The owner will choose the audience and deploy the reviewed version with Sites.
```

Sites compatibility checking and version saving occur in ChatGPT's Sites workflow. This repository's checks verify the static artifact and source contract; they do not provision a hosted site or substitute for a successful Sites saved-version build.

## Review the saved version, then deploy

Open `/`, `/tra-cuu/`, a direct `/bai/.../` link and both `/radar/topgit-radar-report-20261031-2203/` and `/radar/topgit-radar-report-20261031-2213/`. Reload each deep link. Check all ten reports, full-text search, the original source links, article Back restoration and 3D fallback. Test the intended audience/access setting in Sites. The owner then deploys that saved version and records its source commit, version identifier and production URL in state/STATUS.md.

Use Sites' saved versions to select a previous known-working version if rollback is needed. Preserve the source commit for each saved/deployed version. Once Sites assigns the public origin, canonical/share metadata and feeds can use that real origin; no placeholder domain is committed.

## Official references checked 2026-12-10

- [Create a site](https://learn.chatgpt.com/docs/sites/creating-a-site): existing compatible local projects, Sites UI and saving before deployment.
- [Manage a site](https://learn.chatgpt.com/docs/sites/managing-a-site#understand-projects-versions-and-deployments): `.openai/hosting.json`, provisioning `project_id`, optional bindings, saved versions and deployment stages.
- [Publish and share](https://learn.chatgpt.com/docs/sites/publishing-and-sharing): audience controls and checking the published experience.

The repository does not invent undocumented build/output keys for `.openai/hosting.json`; the build/output contract above is supplied to Sites when importing the project.
