# Contributing to XPath Helper Plus

Thanks for helping. This is a Chrome MV3 extension built on the [Vitesse WebExt](https://github.com/antfu-collective/vitesse-webext) layout: a Vue 3 Side Panel, an MV3 service worker, and an all-frames content script.

## Requirements

- Node.js 22.22 or newer (`engines.node`; 24.x needs 24.15+). The repository root has a `.nvmrc` pinning `22.22.2` (the jsdom 31 `^22.22.2` floor and the CI 22.x line), so `nvm use` or `fnm use` selects it. Node 24.0–24.14 is not supported: jsdom 31's `engines` is `^24.15.0`.
- pnpm 10.28.1 (`packageManager` in `package.json`)
- Chrome 116 or newer, for the Side Panel API

## Set up

```bash
git clone https://github.com/mic1on/xpath-helper-plus.git
cd xpath-helper-plus
pnpm install
pnpm build
```

Then open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select the `extension/` directory. Chrome always loads that directory; `pnpm build` regenerates `extension/manifest.json` and `extension/dist/`.

For development, run `pnpm dev`. It clears previous output, watches the Side Panel, background service worker, and content script, and writes into `extension/`. After a rebuild, reload the extension (or the page, for content-script changes) in `chrome://extensions`.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Watch-mode Vite builds for the Side Panel, background, and content script |
| `pnpm build` | Production build into `extension/`; this is the authoritative build |
| `pnpm lint` | ESLint (`@antfu/eslint-config`) |
| `pnpm typecheck` | `vue-tsc --noEmit` |
| `pnpm test:unit` | Vitest unit tests from `tests/unit/**/*.spec.ts` (jsdom) |
| `pnpm test:contract` | Browser-free manifest/bundle assertions against a completed `pnpm build` |
| `pnpm test:e2e` | Builds the extension, serves it on port 3303, and drives the Side Panel and production content bundle in Ego Lite |
| `pnpm release:pack` | Build plus `release/*.zip` packaging |

`pnpm test:e2e` requires the `ego-browser` CLI on `PATH`; it is not installed by `pnpm install`. Its browser-free half lives in `scripts/assert-bundle-contract.mjs` and runs on its own as `pnpm test:contract`.

Before opening a pull request, run `pnpm lint`, `pnpm typecheck`, and `pnpm test:unit`; run `pnpm test:e2e` when you touched the Side Panel, messaging, or content script. CI runs lint, typecheck, and unit tests, then builds and runs the bundle contract check.

## Project layout

- `src/sidepanel/` — Vue Side Panel UI and `useXPathWorkbench.ts`
- `src/background/` — MV3 service worker, including frame hydration
- `src/contentScripts/` — self-contained content script injected into every frame
- `src/xpath.ts` — pure XPath generation/evaluation logic, covered by `tests/unit/xpath.spec.ts`
- `src/manifest.ts` — typed Manifest source
- `extension/` — the directory Chrome loads, plus static icons/locales

Two invariants are easy to break and are asserted by `scripts/e2e-ego.sh`:

1. The content script is a classic MV3 script, so its bundle must stay a self-contained IIFE. Do not import `src/utils.ts` (Side-Panel-only) from `src/contentScripts/`; put shared, dependency-light code in modules such as `src/lib/messaging.ts`.
2. All Vue UI lives in the native Side Panel. Do not reintroduce an iframe-hosted app into the inspected page.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/) with the prefixes already used in this repository: `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`, `ci:`, `build:`. A scope is welcome when it helps (`fix(xpath):`, `ci:`). Keep the subject imperative and under ~72 characters.

## Pull requests

- Branch from `main` and keep one topic per PR. Do not push to `main` directly.
- Describe what changed, why, and how you verified it; fill in the PR template.
- Add or update unit tests for behaviour changes in `src/xpath.ts`, messaging, history, theme, or i18n. Bug fixes should come with a test that fails before the fix.
- Keep diffs surgical. Do not reformat or refactor code unrelated to the change.
- Do not bump `package.json` version unless the PR is meant to publish a release. The Build Release workflow compares versions on merge to `main`; a bump runs lint, typecheck, unit tests, and build, then tags `v<version>` and publishes a GitHub Release. A downgrade fails the workflow.
- Never commit build output: `extension/dist/`, `extension/manifest.json`, and `release/` are generated and git-ignored.

## Reporting bugs and vulnerabilities

Open a bug report with the issue form, including your Chrome version, extension version, and a reproducible page or minimal HTML snippet. Security issues must not be filed publicly — follow [SECURITY.md](./SECURITY.md).

## License

By contributing, you agree that your contributions are licensed under the [Apache License 2.0](./LICENSE).
