// Offline copy of one build. offline.mjs fills in the file list and a version made from its contents.
const files = __FILES__
const store = 'body-hop-__VERSION__'

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(store)
      .then((c) => c.addAll(files.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('body-hop-') && k !== store).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin) return
  // Pages come from the network so a new build shows up at once. The rest of a build never changes.
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('/')))
  else if (files.includes(url.pathname))
    e.respondWith(caches.match(url.pathname).then((hit) => hit ?? fetch(e.request)))
})
