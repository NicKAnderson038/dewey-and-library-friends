// Dewey and Library Friends service worker — simple offline cache.
// Strategy: network-first for page navigations (and the manifest), so a
// new deploy reaches returning visitors right away instead of serving a
// stale app shell forever; cache-first for other same-origin GETs (the
// hashed JS/CSS bundles and icons), with the cached shell as the offline
// fallback so the installed PWA still opens without a connection.
// Narration MP3s under /audio/ are runtime-cached on first play only —
// never precached — so the shell stays small; /audio/manifest.json is
// network-first like the PWA manifest so new lines arrive with deploys.
const CACHE = 'dewey-v4'
const SHELL = ['/', '/index.html', '/manifest.json', '/icons/dewey.svg', '/icons/icon-192.png', '/icons/icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function cacheResponse(request, response) {
  if (response.ok) {
    const cache = await caches.open(CACHE)
    await cache.put(request, response.clone())
  }
  return response
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

  const isNavigation =
    request.mode === 'navigate' || new URL(request.url).pathname.endsWith('/manifest.json')

  if (isNavigation) {
    // Fresh HTML first; fall back to the cached shell only when offline.
    event.respondWith(
      fetch(request)
        .then((response) => cacheResponse(request, response))
        .catch(async () => (await caches.match(request)) ?? caches.match('/index.html')),
    )
    return
  }

  event.respondWith(
    caches.match(request).then(
      (cached) => cached ?? fetch(request).then((response) => cacheResponse(request, response)),
    ),
  )
})
