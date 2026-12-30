// This worker only controls the Panda preview. Bump the version when any
// offline asset changes. The previous worker keeps its tabs until closed.
const prefix = 'cmcnosky-panda-preview-'
const version = prefix + 'v1'
const base = self.registration.scope
const files = [
  './',
  'site.css',
  'site.js',
  'qr.js',
  'media/coffee.webp',
  'media/train.webp',
  'media/run.mp4',
  'media/store.svg',
  'media/store-badge.svg',
  'media/facts.txt',
  'media/icon.png',
  'media/touch.png',
  'media/dm-sans.woff2',
  'media/lilita-one.woff2',
  ...[1, 2, 3, 4, 5].map((i) => 'media/view' + i + '.webp'),
]
const urls = files.map((f) => new URL(f, base).href)
self.addEventListener('install', (ev) => {
  ev.waitUntil(
    caches
      .open(version)
      .then((cache) => cache.addAll(urls.map((url) => new Request(url, { cache: 'no-cache' })))),
  )
})
self.addEventListener('activate', (ev) => {
  ev.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== version) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})
// Media engines, including mobile Safari, request byte ranges even if
// the entire clip is already stored. Serve single ranges from the same copy.
async function respond(request, url) {
  const cached = await (await caches.open(version)).match(url)
  if (!cached) return fetch(request)
  const range = request.headers.get('range')
  if (!range || !url.endsWith('/run.mp4')) return cached
  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  if (!match || !(match[1] || match[2])) return fetch(request)
  const blob = await cached.blob(),
    size = blob.size
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
  if (start > end || start >= size)
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } })
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
      'Accept-Ranges': 'bytes',
      'Content-Type': 'video/mp4',
      'Content-Length': String(end - start + 1),
    },
  })
}
self.addEventListener('fetch', (ev) => {
  const request = ev.request
  if (request.method !== 'GET' || !request.url.startsWith(base)) return
  const url = new URL(request.url)
  url.hash = ''
  if (
    request.mode === 'navigate' &&
    (url.pathname === new URL(base).pathname || url.href.split('?')[0] === base + 'index.html')
  )
    url.href = base
  if (urls.includes(url.href)) ev.respondWith(respond(request, url.href))
})
