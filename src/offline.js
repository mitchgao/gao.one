// Vite supplies an immutable list for this release. Do not intercept external requests.
const cacheName = 'gao-shell-' + BUILD
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(cacheName).then(async (cache) => {
      await cache.addAll(
        SHELL.map((url) => new Request(url, { cache: 'reload' })),
      )
      await self.skipWaiting()
    }),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys())
        if (name.startsWith('gao-shell-') && name !== cacheName)
          await caches.delete(name)
      await self.clients.claim()
    })(),
  )
})
async function serve(request, url) {
  const cache = await caches.open(cacheName)
  if (request.mode === 'navigate') {
    try {
      return await fetch(request)
    } catch {
      return cache.match('/')
    }
  }
  const hit = await cache.match(url)
  if (!hit) return fetch(request)
  // Native audio players may seek, including when the network is offline.
  const range = request.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/)
  if (!range) return hit
  const blob = await hit.blob(),
    start = Number(range[1]),
    end = range[2] ? Math.min(+range[2], blob.size - 1) : blob.size - 1
  if (start > end) return new Response(null, { status: 416 })
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': blob.type,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${end}/${blob.size}`,
    },
  })
}
self.addEventListener('fetch', (event) => {
  const request = event.request,
    url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return
  const path = url.pathname + url.search
  if (
    SHELL.includes(path) ||
    (request.mode === 'navigate' && url.pathname === '/')
  )
    event.respondWith(serve(request, path))
})
