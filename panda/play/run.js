import { LENGTH, RUNNER, course, jump, advance, cue, metres } from './course.js'
import { painter } from './scene.js'

const $ = (id) => document.getElementById(id)
const art = painter($('platform'))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const key = 'panda-platform-150-v1'
let s = course(),
  frame = 0,
  previous = null,
  retryAt = 0,
  audio,
  soundOn = false
let best
const result = () => ({ m: metres(s), n: s.tickets })
const valid = (score) =>
  score &&
  Number.isInteger(score.m) &&
  score.m > 0 &&
  score.m <= LENGTH &&
  Number.isInteger(score.n) &&
  score.n >= 0 &&
  score.n <= 10
const compare = (a, b) => a.m - b.m || a.n - b.n
const describe = (score) => score.m + ' m · ' + score.n + (score.n === 1 ? ' ticket' : ' tickets')
try {
  const saved = JSON.parse(localStorage.getItem(key))
  if (valid(saved)) best = saved
} catch {}

// A fragment is an invitation from a friend, never a verified result.
function readTarget() {
  const match = /^#beat-(\d{1,3})-(\d{1,2})$/.exec(location.hash)
  if (!match) return
  const score = { m: +match[1], n: +match[2] }
  if (valid(score)) return score
}
let target = readTarget()
function record() {
  $('record').textContent = target
    ? 'Target · ' + describe(target)
    : best
      ? 'Best · ' + describe(best)
      : 'Make it 150 m to catch the train.'
}
record()
window.addEventListener('hashchange', () => {
  target = readTarget()
  record()
})
const context = window.AudioContext || window.webkitAudioContext
if (!context) $('sound').hidden = true
function effect(name) {
  if (!soundOn || !audio || audio.state !== 'running') return
  const sound = {
    jump: [225, 550, 0.1],
    ticket: [1330, 1850, 0.065],
    lost: [160, 45, 0.22],
    won: [450, 1100, 0.19],
  }[name]
  if (!sound) return
  const [start, end, len] = sound,
    now = audio.currentTime
  const osc = audio.createOscillator(),
    level = audio.createGain()
  osc.type = name === 'lost' ? 'triangle' : 'sine'
  osc.frequency.setValueAtTime(start, now)
  osc.frequency.exponentialRampToValueAtTime(end, now + len)
  level.gain.setValueAtTime(0, now)
  level.gain.linearRampToValueAtTime(0.065, now + 0.006)
  level.gain.exponentialRampToValueAtTime(0.0001, now + len)
  osc.connect(level).connect(audio.destination)
  osc.start(now)
  osc.stop(now + len)
}
$('sound').addEventListener('click', async () => {
  try {
    if (!audio) audio = new context()
    soundOn = !soundOn
    $('sound').setAttribute('aria-pressed', String(soundOn))
    if (soundOn) {
      await audio.resume()
      effect('ticket')
    }
  } catch {
    soundOn = false
    $('sound').hidden = true
  }
})

function burst(name) {
  if (reduced.matches) return
  const party = name === 'won',
    dust = name === 'land'
  const shades = party
    ? ['#e7440c', '#ffcd36', '#fff5ce', '#57a991']
    : dust
      ? ['#edd6ad', '#fff3d7']
      : ['#ffe057', '#fff9d5', '#fc851b']
  for (let i = 0; i < (party ? 64 : dust ? 5 : 10); i++) {
    const r = Math.random
    s.particles.push({
      x: party ? r() * 400 : RUNNER + (dust ? -10 : 12),
      y: party ? -r() * 100 : dust ? 296 : 182,
      vx: (r() - 0.5) * (dust ? 55 : 158) - (dust ? 86 : 0),
      vy: party ? 40 + r() * 150 : -(r() * 80 + 32),
      rot: r() * 6,
      ttl: party ? 1.9 : dust ? 0.22 : 0.49,
      w: party ? 6 : 4,
      h: party ? 11 : 4,
      color: shades[i % shades.length],
    })
  }
}
function feedback(name) {
  effect(name)
  if (['won', 'land', 'ticket'].includes(name)) burst(name)
}

function setScreen() {
  const running = s.mode === 'running',
    paused = s.mode === 'paused',
    won = s.mode === 'won',
    over = won || s.mode === 'lost'
  $('game').dataset.state = s.mode
  document.body.toggleAttribute('data-paused', paused)
  $('pause').disabled = !(running || paused)
  $('pause').setAttribute('aria-label', paused ? 'Resume run' : 'Pause run')
  $('jump').querySelector('span').textContent = over ? 'Run again' : paused ? 'Resume' : 'Jump'
  $('jump').classList.remove('cue')
  $('share').hidden = !over
  $('manual').hidden = true
  $('outcome').hidden = running
  $('status').textContent = ''
  if (running) {
    $('instruction').textContent = 'Tap anywhere on the course to jump.'
    record()
    return
  }
  if (paused) {
    $('eyebrow').textContent = 'Platform 150'
    $('headline').textContent = 'Run paused.'
    $('details').textContent = describe(result())
    $('instruction').textContent = 'Tap to pick up where you left off.'
    return
  }
  const score = result(),
    improved = !best || compare(score, best) > 0
  if (improved) {
    best = score
    try {
      localStorage.setItem(key, JSON.stringify(best))
    } catch {}
  }
  $('eyebrow').textContent = won ? 'All aboard!' : 'Hit a suitcase'
  $('headline').textContent = won ? (s.tickets === 10 ? 'Perfect run!' : 'Train caught!') : 'So close!'
  if (!won && score.m < 110) $('headline').textContent = 'Missed the train!'
  $('details').textContent = describe(score)
  $('instruction').textContent = target
    ? compare(score, target) > 0
      ? 'You beat the target!'
      : compare(score, target) === 0
        ? 'You matched the target!'
        : 'Try again to beat the target.'
    : won
      ? s.tickets === 10
        ? 'Can a friend match it?'
        : 'Go for all 10 tickets!'
      : 'Tap when you see “Jump now!”'
  record()
  retryAt = performance.now() + 300
}

function sync() {
  const m = metres(s)
  if ($('metres').textContent !== String(m)) {
    $('metres').textContent = m
    $('progress').value = m
  }
  if ($('tickets').textContent !== String(s.tickets)) $('tickets').textContent = s.tickets
  const ready = cue(s)
  if (ready !== $('jump').classList.contains('cue')) {
    $('jump').classList.toggle('cue', ready)
    $('jump').querySelector('span').textContent = ready ? 'Jump now!' : 'Jump'
  }
  art.render(s, reduced.matches)
}
function request() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(tick)
}
function tick(now) {
  frame = 0
  if (document.hidden) return
  const elapsed = previous === null ? 0 : Math.max(0, (now - previous) / 1000)
  if (s.mode === 'ready' && previous !== null && elapsed < 1 / 24) {
    request()
    return
  }
  previous = now
  if (s.mode === 'running') {
    if (elapsed > 0.45) {
      pause()
      return
    }
    advance(s, elapsed, feedback)
    if (s.mode !== 'running') {
      if (reduced.matches && s.mode === 'won') s.height = 0
      setScreen()
    }
  } else if (s.mode === 'ready') {
    s.time += elapsed
  } else if (s.mode === 'won') {
    s.after += elapsed
    s.time += elapsed
    s.height = Math.max(0, s.height - elapsed * 230)
    s.landing = 0
  }
  if (s.particles.length) {
    for (const p of s.particles) {
      p.x += p.vx * elapsed
      p.y += p.vy * elapsed
      p.vy += elapsed * (s.mode === 'won' ? 310 : 365)
      p.ttl -= elapsed
      p.rot += elapsed * 5
    }
    s.particles = s.particles.filter((p) => p.ttl > 0)
  }
  sync()
  if (
    s.mode === 'running' ||
    (!reduced.matches && (s.mode === 'ready' || (s.mode === 'won' && s.after < 2)))
  )
    request()
}
function pause() {
  if (s.mode !== 'running') return
  s.mode = 'paused'
  cancelAnimationFrame(frame)
  frame = 0
  previous = null
  setScreen()
  sync()
}
function act() {
  if (document.hidden || performance.now() < retryAt) return
  if (soundOn && audio?.state !== 'running') audio?.resume().catch(() => {})
  if (s.mode === 'running') {
    jump(s, feedback)
    return
  }
  const resuming = s.mode === 'paused'
  if (!resuming) s = course()
  s.mode = 'running'
  if (!resuming) jump(s, feedback)
  previous = null
  setScreen()
  sync()
  request()
}
$('pause').addEventListener('click', () => (s.mode === 'running' ? pause() : act()))
$('game').addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0 || e.target.closest('#share, #manual')) return
  e.preventDefault()
  act()
})
// Keyboard and assistive technology can also activate the real button.
$('jump').addEventListener('click', (e) => {
  if (e.detail === 0) act()
})
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input')) return
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (!e.repeat) {
      if (s.mode === 'running') pause()
      else if (s.mode === 'paused') act()
    }
  } else if (['Space', 'ArrowUp', 'Enter'].includes(e.code)) {
    if (e.code !== 'ArrowUp' && e.target.closest('button:not(#jump),a')) return
    e.preventDefault()
    if (!e.repeat) act()
  }
})
window.addEventListener('blur', pause)
window.addEventListener('pagehide', pause)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause()
    cancelAnimationFrame(frame)
    frame = 0
  } else {
    previous = null
    request()
  }
})
new ResizeObserver(() => {
  art.size()
  sync()
}).observe($('platform'))
document.fonts.ready.then(sync)
reduced.addEventListener('change', () => {
  previous = null
  sync()
  request()
})
sync()
if (!reduced.matches) request()

$('share').addEventListener('click', async () => {
  const current = s
  const score = result()
  const url = new URL('./#beat-' + score.m + '-' + score.n, location.href).href
  const text =
    'I got ' +
    describe(score) +
    ' on Platform 150. Can you ' +
    (score.m === 150 && score.n === 10 ? 'match' : 'beat') +
    ' that?'
  if (navigator.share) {
    try {
      await navigator.share({ text, url })
      return
    } catch (e) {
      if (e.name === 'AbortError') return
    }
  }
  if (s !== current) return
  try {
    await navigator.clipboard.writeText(url)
    if (s === current) $('status').textContent = 'Challenge link copied.'
  } catch {
    if (s !== current) return
    $('manual').value = url
    $('manual').hidden = false
    $('manual').focus()
    $('manual').select()
    $('status').textContent = 'Copy this link to challenge a friend.'
  }
})

// A first visit straight from a message can also prepare offline play.
if ('serviceWorker' in navigator && !navigator.connection?.saveData) {
  window.addEventListener('load', () => {
    const video = document.createElement('video')
    const format =
      !video.canPlayType('video/mp4; codecs="avc1.640016"') &&
      video.canPlayType('video/webm; codecs="vp9"')
        ? 'webm'
        : 'mp4'
    navigator.serviceWorker
      .register('../sw.js?clip=' + format, { scope: '../', updateViaCache: 'none' })
      .catch(() => {})
  })
}
