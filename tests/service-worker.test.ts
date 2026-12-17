import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8')

describe('service worker update strategy', () => {
  it('serves navigations network-first so new deploys reach returning visitors', () => {
    expect(sw).toContain("request.mode === 'navigate'")
    // The navigation branch fetches before consulting the cache.
    const navBranch = sw.slice(sw.indexOf('if (isNavigation)'))
    expect(navBranch.indexOf('fetch(request)')).toBeLessThan(
      navBranch.indexOf('caches.match(request)'),
    )
  })

  it('falls back to the cached shell when offline', () => {
    expect(sw).toContain("caches.match('/index.html')")
  })

  it('only caches successful responses', () => {
    expect(sw).toContain('response.ok')
  })
})

describe('service worker cache version', () => {
  it('uses the dewey-v3 cache for the drills release', () => {
    expect(sw).toContain("const CACHE = 'dewey-v3'")
  })
})
