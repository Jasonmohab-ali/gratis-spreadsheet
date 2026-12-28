self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version)
      try {
        for (let i = 0; i < files.length; i += 12)
          await cache.addAll(
            files
              .slice(i, i + 12)
              .map((path) => new Request(path, { cache: 'reload' })),
          )
      } catch (error) {
        await caches.delete(version)
        throw error
      }
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== version) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== location.origin) return
  let path
  try {
    path = url.pathname === '/' ? '/index.html' : decodeURI(url.pathname)
  } catch {
    return
  }
  const part = slices[path]
  if (!part && !files.includes(path)) return
  event.respondWith(
    caches.open(version).then(async (cache) => {
      if (part) {
        const [pack, start, end] = part
        const response = await cache.match('/offline-data/' + pack + '.bin')
        if (response)
          return new Response(
            (await response.blob()).slice(
              start,
              end,
              'application/octet-stream',
            ),
          )
      }
      return (await cache.match(path)) || fetch(event.request)
    }),
  )
})
