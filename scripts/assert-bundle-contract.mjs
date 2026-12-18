#!/usr/bin/env node
// Static manifest/bundle contract shared by `pnpm test:contract` (CI) and
// `scripts/e2e-ego.sh`. Everything here is browser-free, so it runs on any
// runner; it requires a completed `pnpm build`.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = path => readFileSync(join(root, path), 'utf8')

if (!existsSync(join(root, 'extension/manifest.json'))) {
  throw new Error('extension/manifest.json is missing; run `pnpm build` before the bundle contract check')
}

const manifest = JSON.parse(read('extension/manifest.json'))
assert.equal(manifest.side_panel.default_path, 'dist/sidepanel/index.html')
assert.equal(manifest.background.service_worker, 'dist/background/index.js')
assert.deepEqual(manifest.content_scripts[0].js, ['dist/contentScripts/index.global.js'])
assert.equal(manifest.content_scripts[0].all_frames, true)
assert.equal(manifest.content_scripts[0].match_about_blank, true)
assert.ok(manifest.permissions.includes('sidePanel'))
assert.ok(!manifest.permissions.includes('scripting'))
assert.equal(manifest.web_accessible_resources, undefined)

// Source-level isolation (AGENTS.md contract): the classic MV3 content script
// must not import the Side-Panel-only src/utils.ts, or the built IIFE would
// pull in Side Panel runtime code. Assert the source import graph directly so a
// regression is caught before it ever reaches the built-bundle check below.
const contentSource = read('src/contentScripts/index.ts')
assert.doesNotMatch(
  contentSource,
  /from\s+['"]@\/utils['"]/,
  'src/contentScripts/index.ts must not import @/utils (Side-Panel-only module)',
)
assert.doesNotMatch(
  contentSource,
  /from\s+['"](?:\.\.\/)+utils['"]/,
  'src/contentScripts/index.ts must not import ../utils (Side-Panel-only module)',
)

for (const path of [
  'extension/dist/background/index.js',
  'extension/dist/contentScripts/index.global.js',
]) {
  const bundle = read(path)
  assert.doesNotMatch(bundle, /(^|[;}])\s*import\s/m)
  assert.doesNotMatch(bundle, /\sfrom\s+["']/)
}

console.log('Bundle contract: manifest, content-script source, and built bundles match the expected shape')
