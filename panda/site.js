const slides = [
  [
    'Bamboo Grove',
    'Tap to jump.',
    'Bamboo ahead? Tap the screen to clear it. You’ll feel a little bump on your wrist when your panda lands. Make it 150 metres and the season changes.',
    'Panda leaping over a bamboo stalk at 153 metres in summer',
    'media/view4.webp',
  ],
  [
    'Mist Terraces',
    'Mind the gap.',
    'The ground drops away between terraces. Wait for the edge, then tap. As the seasons turn, your speed, visibility and jump distance can change.',
    'Panda jumping between platforms in Mist Terraces',
    'media/view5.webp',
  ],
  [
    'Worlds',
    'Five ways to run.',
    'Once you’ve cleared the bamboo and gaps, try ducking icicles in Snow Pass. Time your jumps to the swing of Lantern Row. In Ash Hollow, the ground can crumble under your paws.',
    'The in-game world selection, including Snow Pass and Lantern Row',
    'media/view3.webp',
  ],
  [
    'Pandas',
    'Meet the crew.',
    'Start with Panda. Earn Reedpaw, Jadepaw, Cinderpaw and Emberpaw by playing. The coins you see in the market come from your runs. There’s nothing else to buy.',
    'The in-game panda selection with five characters',
    'media/view2.webp',
  ],
  [
    'Daily streak',
    'One more day.',
    'Try the daily quest, chase your best distance and keep an eye on your streak. Add the streak to your watch face to see it without opening the game.',
    'The home screen showing a five-day streak and a personal best',
    'media/view1.webp',
  ],
]
const $ = (id) => document.getElementById(id)
for (const btn of document.querySelectorAll('[data-open]'))
  btn.onclick = () => {
    const d = $(btn.dataset.open)
    d.showModal()
    d.scrollTop = 0
    if (d.id === 'film') {
      const v = $('reel')
      v.currentTime = 0
      v.play().catch(() => {
        if (v.error) $('videoFallback').hidden = false
      })
    }
  }
for (const d of document.querySelectorAll('dialog')) {
  d.querySelector('[data-close]').onclick = () => d.close()
  d.onclick = (e) => {
    if (e.target === d) {
      const r = d.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        d.close()
    }
  }
  d.onclose = () => {
    if (d.id === 'film') $('reel').pause()
    if (d.id === 'engineering' && location.hash === '#engineering')
      history.replaceState(null, '', priorHash || location.pathname)
  }
}
let current = 0
const pips = document.querySelectorAll('[data-i]')
function slide(index) {
  current = (index + slides.length) % slides.length
  const s = slides[current]
  $('caption').textContent = s[0]
  $('numb').textContent = '0' + (current + 1) + ' of 05'
  $('slidehead').textContent = s[1]
  $('bodytext').textContent = s[2]
  $('screen').alt = s[3]
  $('screen').src = s[4]
  pips.forEach((b, i) => b.setAttribute('aria-current', String(i === current)))
}
for (const b of pips) b.onclick = () => slide(+b.dataset.i)
for (const b of document.querySelectorAll('[data-step]'))
  b.onclick = () => slide(current + Number(b.dataset.step))
$('game').onkeydown = (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    slide(current + (e.key === 'ArrowLeft' ? -1 : 1))
  }
}
let start
$('screen').addEventListener('touchstart', (e) => (start = e.touches[0].clientX), { passive: true })
$('screen').addEventListener(
  'touchend',
  (e) => {
    const d = start - e.changedTouches[0].clientX
    if (Math.abs(d) > 50) slide(current + (d > 0 ? 1 : -1))
  },
  { passive: true },
)

// Fragments keep the challenge local to the browser. Only two known scenes
// and a positive, four-digit-or-shorter target are accepted.
const canvas = $('previewCard'),
  ctx = canvas.getContext('2d')
const metres = $('metres'),
  place = $('place'),
  form = $('makeCard')
const scenes = {
  train: {
    ending: 'before the train arrives?',
    alt: 'A panda in an orange scarf leaps over an express train at a mountain station.',
  },
  coffee: {
    ending: 'before your coffee’s ready?',
    alt: 'A panda flies over a coffee cup and espresso machine.',
  },
}
const shareURL = (name, distance) => new URL('./#' + name + '-' + distance, location.href).href
const artwork = new Map()
const fontsReady = Promise.all([
  document.fonts.load('106px Poster'),
  document.fonts.load('800 46px Sans'),
])
function getArt(name) {
  if (!artwork.has(name)) {
    const img = new Image()
    img.src = 'media/' + name + '.webp'
    artwork.set(
      name,
      img
        .decode()
        .then(() => img)
        .catch((err) => {
          artwork.delete(name)
          throw err
        }),
    )
  }
  return artwork.get(name)
}
function drawQR(url) {
  const code = qrcode(0, 'M')
  code.addData(url)
  code.make()
  const count = code.getModuleCount(),
    step = Math.floor(136 / (count + 8))
  const startX = 970 - Math.floor((count * step) / 2),
    startY = 1274 - Math.floor((count * step) / 2)
  ctx.fillStyle = '#fff'
  ctx.fillRect(902, 1206, 136, 136)
  ctx.fillStyle = '#112e22'
  for (let r = 0; r < count; r++)
    for (let c = 0; c < count; c++) {
      if (code.isDark(r, c)) ctx.fillRect(startX + c * step, startY + r * step, step, step)
    }
}
let drawRequest = 0
const save = form.querySelector('[type=submit]')
async function renderCard() {
  $('manual').hidden = true
  const id = ++drawRequest
  const name = place.value,
    distance = metres.valueAsNumber
  save.disabled = true
  if (!metres.validity.valid) {
    $('message').textContent = 'Choose a whole number from 1 to 9,999.'
    return
  }
  $('message').textContent = 'The picture and QR code are made on this device.'
  try {
    const [img] = await Promise.all([getArt(name), fontsReady])
    if (id !== drawRequest) return
    const first = 'Can you hit ' + distance + ' m',
      second = scenes[name].ending
    const shade = '#112e22',
      light = '#ffebc9'
    ctx.fillStyle = light
    ctx.fillRect(0, 0, 1080, 1350)
    ctx.drawImage(img, 0, 165, 1080, 1080)
    const fade = ctx.createLinearGradient(0, 165, 0, 213)
    fade.addColorStop(0, light)
    fade.addColorStop(1, '#ffebc900')
    ctx.fillStyle = fade
    ctx.fillRect(0, 165, 1080, 48)
    ctx.fillStyle = shade
    ctx.textAlign = 'center'
    ctx.font = '106px Poster'
    ctx.fillText(first, 540, 111, 984)
    ctx.font = '800 46px Sans'
    ctx.fillText(second, 540, 179, 1000)
    ctx.fillStyle = shade
    ctx.fillRect(0, 1198, 1080, 152)
    ctx.fillStyle = light
    ctx.textAlign = 'left'
    ctx.font = '65px Poster'
    ctx.fillText('Panda Panda Runner', 42, 1271)
    ctx.font = '750 28px Sans'
    ctx.fillText('Apple Watch only    /    Scan to open the challenge', 45, 1309)
    ctx.font = '500 15px Sans'
    ctx.fillText(
      'Apple Watch is a trademark of Apple Inc., registered in the U.S. and other countries.',
      45,
      1335,
    )
    drawQR(shareURL(name, distance))
    canvas.setAttribute('aria-label', first + ' ' + second + ' QR code for this challenge.')
    save.disabled = false
  } catch {
    $('message').textContent = 'The card couldn’t load. You can still share the challenge link.'
  }
}
form.addEventListener('input', renderCard)
form.addEventListener('change', renderCard)
form.onsubmit = (e) => {
  e.preventDefault()
  if (save.disabled || !form.reportValidity()) return
  const filename = 'Panda Panda - ' + place.value + ' - ' + metres.valueAsNumber + 'm.png'
  canvas.toBlob((blob) => {
    if (!blob) {
      $('message').textContent = 'Card unavailable. Try sharing the link.'
      return
    }
    const a = document.createElement('a')
    a.download = filename
    a.href = URL.createObjectURL(blob)
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 60000)
    $('message').textContent = 'PNG ready. Its QR code opens this challenge.'
  })
}
const canShare = typeof navigator.share === 'function'
$('shareLabel').textContent = canShare ? 'Share link' : 'Copy link'
$('share').onclick = async () => {
  if (!form.reportValidity()) return
  const name = place.value,
    distance = metres.valueAsNumber,
    url = shareURL(name, distance)
  if (canShare) {
    try {
      await navigator.share({
        title: 'Panda Panda Runner',
        text: 'Can your panda hit ' + distance + ' m ' + scenes[name].ending,
        url,
      })
      return
    } catch (err) {
      if (err.name === 'AbortError') return
    }
  }
  try {
    await navigator.clipboard.writeText(url)
    $('message').textContent = 'Copied the ' + distance + ' m challenge link.'
  } catch {
    const input = $('manual')
    input.value = url
    input.hidden = false
    input.focus()
    input.select()
    $('message').textContent = 'Copy the selected link to send your challenge.'
  }
}

// Only report resources visible to this page and a confirmed offline cache.
// Select from the same sources as the video player. Keep just one offline.
const format =
  !$('reel').canPlayType('video/mp4; codecs="avc1.640016"') &&
  $('reel').canPlayType('video/webm; codecs="vp9"')
    ? 'webm'
    : 'mp4'
$('format').textContent = format === 'webm' ? 'a 0.32 MB WebM' : 'a 0.45 MB MP4'
const cachePrefix = 'cmcnosky-panda-preview-'
const offlineAssets = [
  './',
  'site.js',
  'site.css',
  'qr.js',
  'play/',
  'play/play.css',
  'play/course.js',
  'play/scene.js',
  'play/run.js',
  'play/valley.webp',
  'play/select.js',
  'play/bamboo/',
  'play/bamboo/course.js',
  'play/bamboo/forest.js',
  'play/bamboo/play.js',
  'play/bamboo/screen.css',
  'media/coffee.webp',
  'media/train.webp',
  'media/run.' + format,
  'media/store-badge.svg',
  'media/store.svg',
  'media/view1.webp',
  'media/view2.webp',
  'media/view3.webp',
  'media/view4.webp',
  'media/view5.webp',
  'media/lilita-one.woff2',
  'media/dm-sans.woff2',
  'media/facts.txt',
  'media/icon.png',
  'media/touch.png',
]
let priorHash = '',
  installing = false
async function diagnostics() {
  $('sharing').textContent = canShare
    ? 'Native share menu'
    : navigator.clipboard
      ? 'Clipboard'
      : 'Select link'
  const cross = performance
    .getEntriesByType('resource')
    .filter((e) => /^https?:/.test(e.name) && new URL(e.name).origin !== location.origin)
  $('origins').textContent = cross.length + ' third-party requests'
  let ok = false,
    bytes = 0
  try {
    const reg = await navigator.serviceWorker.getRegistration('./')
    if (reg?.active && reg.scope === new URL('./', location.href).href) {
      for (const key of (await caches.keys()).filter((k) => k.startsWith(cachePrefix))) {
        const bucket = await caches.open(key)
        if (
          !(await Promise.all(offlineAssets.map((f) => bucket.match(new URL(f, location.href))))).every(
            Boolean,
          )
        )
          continue
        const cached = await bucket.keys()
        bytes = (
          await Promise.all(cached.map(async (req) => (await (await bucket.match(req)).blob()).size))
        ).reduce((a, b) => a + b, 0)
        ok = true
        break
      }
    }
  } catch {}
  $('cached').textContent = ok
    ? 'Ready · ' + (bytes / 1e6).toFixed(2) + ' MB'
    : installing
      ? 'Preparing…'
      : 'Not saved'
  $('cacheHint').textContent = ok
    ? 'Try airplane mode and reload this tab. Play the demo, make a card or replay the clip.'
    : installing
      ? 'This browser is preparing the offline copy.'
      : 'Use this preview online. Offline storage may be unavailable or disabled.'
}
if ('serviceWorker' in navigator && !navigator.connection?.saveData) {
  installing = true
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('./sw.js?clip=' + format, {
        scope: './',
        updateViaCache: 'none',
      })
      await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((resolve) => setTimeout(resolve, 20000)),
      ])
    } catch {
    } finally {
      installing = false
      diagnostics()
    }
  })
  navigator.serviceWorker.addEventListener('controllerchange', diagnostics)
}
function route() {
  const hash = location.hash
  if (hash === '#engineering') {
    if (!$('engineering').open) $('engineering').showModal()
    diagnostics()
    return
  }
  if ($('engineering').open) $('engineering').close()
  priorHash = hash
  const match = hash.match(/^#(train|coffee)-([1-9]\d{0,3})$/)
  if (match || !hash) {
    const name = match ? match[1] : 'train'
    const distance = match ? Number(match[2]) : 150
    place.value = name
    metres.value = distance
    $('scene').src = 'media/' + name + '.webp'
    $('scene').alt = scenes[name].alt
    $('hook').textContent =
      'Can your panda run ' + distance + (distance === 1 ? ' metre ' : ' metres ') + scenes[name].ending
    if ($('tagline'))
      $('tagline').textContent = match
        ? 'A challenge for Apple Watch.'
        : 'Jump the bamboo. Make it to summer.'
    if (match) window.scrollTo({ top: 0, behavior: 'instant' })
    renderCard()
  }
}
window.addEventListener('hashchange', route)
$('example').onclick = () => {
  if ($('engineering').open) $('engineering').close()
}
$('reel').onerror = () => {
  $('videoFallback').hidden = false
}
if (location.hash) renderCard()
route()
