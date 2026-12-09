## What changed

<!-- One or two sentences. Link the issue this closes, if any: Closes #123 -->

## Why

<!-- The user-visible problem or the maintenance reason. -->

## Verification

<!-- Paste the commands you ran and their result. Delete lines that do not apply. -->

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test:unit`
- `pnpm test:e2e` (Side Panel + content-script flow in Ego Lite)
- Manual check: loaded `extension/` in Chrome, verified …

## Checklist

- [ ] The change is scoped to the problem above; no unrelated refactors or reformatting.
- [ ] XPath generation/evaluation changes have unit coverage in `tests/unit/`.
- [ ] `src/contentScripts/` still builds as a self-contained IIFE (no `@/utils` import, no ESM imports in `extension/dist/contentScripts/index.global.js`).
- [ ] Side Panel commands still target the correct `tabId`/`frameId` pair, and mode/enabled updates still broadcast without `frameId`.
- [ ] `package.json` version is unchanged, unless this PR is intended to publish a release (the Build Release workflow tags and publishes on every version bump).
