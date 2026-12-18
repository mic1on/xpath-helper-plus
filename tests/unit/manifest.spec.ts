import { afterEach, describe, expect, it, vi } from 'vitest'
import pkg from '../../package.json'
import { getManifest } from '@/manifest'

// Guards the MV3 manifest that `scripts/prepare.ts` writes to
// `extension/manifest.json`. Before this file, `getManifest()` had no coverage
// and the permission/service-worker contract was only checked end-to-end.
const manifest = await getManifest()
const contentScript = manifest.content_scripts![0]

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('getManifest', () => {
  it('declares Manifest V3 with the Side Panel Chrome floor', () => {
    expect(manifest.manifest_version).toBe(3)
    expect(manifest.minimum_chrome_version).toBe('116')
  })

  it('takes the version from package.json', () => {
    expect(manifest.version).toBe(pkg.version)
  })

  it('localizes name, description, and action title', () => {
    expect(manifest.name).toBe('__MSG_extensionName__')
    expect(manifest.description).toBe('__MSG_extensionDescription__')
    expect(manifest.action?.default_title).toBe('__MSG_actionTitle__')
    expect(manifest.default_locale).toBe('en')
  })

  it('loads a classic service worker, never an ES module', () => {
    expect(manifest.background?.service_worker).toBe('dist/background/index.js')
    expect(manifest.background).not.toHaveProperty('type')
  })

  it('points the Side Panel at the built entry', () => {
    expect(manifest.side_panel?.default_path).toBe('dist/sidepanel/index.html')
  })

  it('injects the content script into every frame at document_start', () => {
    expect(manifest.content_scripts).toHaveLength(1)
    expect(contentScript.matches).toEqual(['<all_urls>'])
    expect(contentScript.all_frames).toBe(true)
    expect(contentScript.match_about_blank).toBe(true)
    expect(contentScript.run_at).toBe('document_start')
    expect(contentScript.js).toEqual(['dist/contentScripts/index.global.js'])
    expect(contentScript.css).toEqual(['dist/contentScripts/style.css'])
  })

  it('requests exactly the activeTab and sidePanel permissions', () => {
    expect([...manifest.permissions!].sort()).toEqual(['activeTab', 'sidePanel'])
  })

  it('binds the open-side-panel command to Alt+Shift+X', () => {
    const command = manifest.commands?.['open-side-panel']
    const suggestedKey = command?.suggested_key
    expect(typeof suggestedKey).toBe('object')
    expect(typeof suggestedKey === 'object' ? suggestedKey.default : undefined).toBe('Alt+Shift+X')
    expect(command?.description).toBeTruthy()
  })

  it('exposes no web accessible resources', () => {
    expect(manifest.web_accessible_resources).toBeUndefined()
  })

  it('uses the strict CSP in production and the dev-server CSP otherwise', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.resetModules()
    const { getManifest: getProductionManifest } = await import('@/manifest')
    expect((await getProductionManifest()).content_security_policy?.extension_pages)
      .toBe('script-src \'self\'; object-src \'self\'')

    vi.stubEnv('NODE_ENV', 'development')
    vi.resetModules()
    const { getManifest: getDevManifest } = await import('@/manifest')
    expect((await getDevManifest()).content_security_policy?.extension_pages)
      .toBe('script-src \'self\' http://localhost:3303; object-src \'self\'')
  })
})
