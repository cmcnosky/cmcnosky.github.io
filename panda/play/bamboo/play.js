import {
  course,
  start,
  tap,
  advance,
  metres,
  hint,
  ANCHOR,
  FLOOR,
  HZ,
  SUMMER,
  END,
  LIGHTS,
} from './course.js'
import { painter } from './forest.js'
const $ = (id) => document.getElementById(id)
const view = painter($('forest'))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const storage = 'panda-firefly-180-v1'
const score = () => ({ m: metres(s), n: s.lights })
const compare = (a, b) => a.m - b.m || a.n - b.n
const format = (a) => a.m + ' m · ' + a.n + (a.n === 1 ? ' firefly' : ' fireflies')
const valid = (a) =>
  a &&
  Number.isInteger(a.m) &&
  Number.isInteger(a.n) &&
  a.m > 0 &&
  a.m <= END &&
  a.n >= 0 &&
  a.n <= LIGHTS
let s = course(),
  fx = [],
  time = 0,
  last = null,
  frame = 0,
  lock = 0,
  best,
  help = false,
  pausedMode
let context,
  unmuted = false,
  target
try {
  const item = JSON.parse(localStorage.getItem(storage))
  if (valid(item)) best = item
} catch {}
function challenge() {
  const parts = /^#run-(\d{1,3})-(\d{1,2})$/.exec(location.hash)
  const item = parts && { m: +parts[1], n: +parts[2] }
  target = valid(item) ? item : null
  note()
}
function note() {
  $('note').textContent = target
    ? 'Target · ' + format(target)
    : best
      ? 'Best · ' + format(best)
      : '180 m web course · 14 fireflies'
}
challenge()
window.addEventListener('hashchange', challenge)
const Sound = window.AudioContext || window.webkitAudioContext
if (!Sound) $('sound').hidden = true
function effect(type) {
  if (!unmuted || context?.state !== 'running') return
  const range = {
    land: [112, 63, 0.054],
    light: [1520, 1790, 0.07],
    lost: [156, 52, 0.18],
    won: [490, 1200, 0.21],
  }[type]
  if (!range) return
  const [a, b, d] = range,
    t = context.currentTime
  const osc = context.createOscillator(),
    gain = context.createGain()
  osc.frequency.setValueAtTime(a, t)
  osc.frequency.exponentialRampToValueAtTime(b, t + d)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.linearRampToValueAtTime(type === 'land' ? 0.085 : 0.05, t + 0.006)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + d)
  osc.connect(gain).connect(context.destination)
  osc.start(t)
  osc.stop(t + d)
}
$('sound').onclick = async () => {
  try {
    context ??= new Sound()
    unmuted = !unmuted
    $('sound').setAttribute('aria-pressed', String(unmuted))
    if (unmuted) {
      await context.resume()
      effect('light')
    }
  } catch {
    unmuted = false
    $('sound').hidden = true
  }
}
function onEvent(event, plant) {
  effect(event)
  if (event === 'go') screen()
  if (reduced.matches || !['light', 'land', 'won'].includes(event)) return
  const ground = event === 'land',
    win = event === 'won'
  for (let i = 0; i < (win ? 38 : ground ? 5 : 9); i++) {
    const r = Math.random
    fx.push({
      x: win ? r() * 420 : ground ? ANCHOR - 12 : ANCHOR + plant.light - s.x,
      y: win ? 512 : ground ? FLOOR - 3 : FLOOR - plant.level,
      vy: win ? -190 - r() * 310 : -45 - r() * 88,
      vx: (r() - 0.55) * 120 - (ground ? 52 : 0),
      life: win ? 1.7 : ground ? 0.18 : 0.4,
      size: win ? 4 : 2.4,
      color: ground ? '#a9cfc0' : i % 2 ? '#c2ff9c' : '#fff4b1',
    })
  }
}
function screen() {
  const mode = s.mode,
    active = mode === 'running' || mode === 'countdown',
    paused = mode === 'paused',
    won = mode === 'won',
    over = won || mode === 'lost'
  $('game').dataset.state = mode
  document.body.toggleAttribute('data-paused', paused)
  $('pause').disabled = !active && !paused
  $('pause').setAttribute('aria-label', paused ? 'Resume run' : 'Pause run')
  $('countdown').hidden = mode !== 'countdown'
  $('invite').hidden = mode !== 'ready'
  $('finish').hidden = !paused && !over
  $('share').hidden = !over
  $('status').textContent = ''
  $('manual').hidden = true
  $('action').classList.remove('cue')
  $('action').querySelector('span').textContent =
    mode === 'ready'
      ? 'Run'
      : paused
        ? 'Resume'
        : over
          ? 'Run again'
          : mode === 'countdown'
            ? 'Get ready…'
            : 'Tap to jump'
  note()
  if (paused) {
    $('caption').textContent = 'Firefly Run'
    $('headline').textContent = 'Paused'
    $('detail').textContent = 'Tap to resume.'
  } else if (over) {
    const now = score()
    if (!best || compare(now, best) > 0) {
      best = now
      try {
        localStorage.setItem(storage, JSON.stringify(now))
      } catch {}
    }
    $('caption').textContent = won ? '180 m complete' : s.summer ? 'Summer' : 'Spring'
    $('headline').textContent = won
      ? s.lights === LIGHTS
        ? 'Perfect run!'
        : 'Across the grove!'
      : s.y > 0
        ? s.phase > 0.5
          ? 'Too early!'
          : 'Too late!'
        : 'Hit bamboo!'
    $('detail').textContent = format(now)
    if (target) {
      const diff = compare(now, target)
      $('note').textContent =
        diff > 0 ? 'Target beaten!' : diff === 0 ? 'Target matched!' : 'Target · ' + format(target)
    } else if (!won && now.m < 35 && !help) $('note').textContent = 'Try turning on jump cues below.'
    else note()
    lock = performance.now() + 300
  }
}
function set(id, value) {
  const node = $(id)
  if (node.textContent !== String(value)) node.textContent = value
}
function render() {
  const m = metres(s)
  set('metres', m)
  set('lights', s.lights)
  const summer = s.summer
  set('season', summer ? 'Summer' : 'Spring')
  set('phase', summer ? 'Final stretch' : 'Next season')
  set('next', summer ? 'Finish at ' + END + ' m' : 'Summer at ' + SUMMER + ' m')
  const progress = $('progress'),
    total = summer ? END - SUMMER : SUMMER,
    value = summer ? m - SUMMER : m
  if (progress.max !== total) progress.max = total
  if (progress.value !== value) progress.value = value
  $('banner').hidden = !(s.mode === 'running' && s.change > 0)
  if (s.mode === 'countdown') {
    set('number', Math.ceil(s.remaining / HZ))
    const pct = (100 * (((s.remaining - 1) % HZ) + 1)) / HZ
    $('sweep').setAttribute('stroke-dasharray', pct + ' 100')
  }
  if (s.mode === 'running') {
    const go = help && hint(s)
    if (go !== $('action').classList.contains('cue')) {
      $('action').classList.toggle('cue', go)
      $('action').lastElementChild.textContent = go ? 'Jump now!' : 'Tap to jump'
    }
  }
  view.render(s, time, reduced.matches, fx)
}
function request() {
  if (!frame && !document.hidden && !$('movie').open) frame = requestAnimationFrame(tick)
}
function tick(now) {
  frame = 0
  if (document.hidden || $('movie').open) return
  const dt = last === null ? 0 : Math.max(0, (now - last) / 1000)
  if (s.mode === 'ready' && last !== null && dt < 1 / 24) {
    request()
    return
  }
  last = now
  const active = s.mode === 'countdown' || s.mode === 'running'
  if (active && dt > 0.45) {
    pause()
    return
  }
  if (s.mode !== 'paused') time += dt
  if (active) {
    advance(s, dt, onEvent)
    if (s.mode === 'lost' || s.mode === 'won') screen()
  }
  if (s.mode !== 'paused') {
    for (const p of fx) {
      p.x += dt * p.vx
      p.y += dt * p.vy
      p.vy += dt * 300
      p.life -= dt
    }
    fx = fx.filter((p) => p.life > 0)
  }
  render()
  if (
    s.mode === 'running' ||
    s.mode === 'countdown' ||
    (s.mode === 'ready' && !reduced.matches) ||
    (s.mode === 'won' && fx.length)
  )
    request()
}
function stop() {
  cancelAnimationFrame(frame)
  frame = 0
  last = null
}
function pause() {
  if (!['running', 'countdown'].includes(s.mode)) return
  pausedMode = s.mode
  s.mode = 'paused'
  stop()
  screen()
  render()
}
function act() {
  if (document.hidden || $('movie').open || performance.now() < lock) return
  if (unmuted && context?.state !== 'running') context?.resume().catch(() => {})
  if (s.mode === 'running') {
    tap(s, onEvent)
    return
  }
  if (s.mode === 'countdown') return
  if (s.mode === 'paused') s.mode = pausedMode
  else {
    s = course()
    fx = []
    time = 0
    start(s)
  }
  last = null
  screen()
  render()
  request()
}
$('game').addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest('#manual,#share,#status')) return
  event.preventDefault()
  act()
})
$('action').onclick = (e) => {
  if (!e.detail) act()
}
$('pause').onclick = () => (s.mode === 'paused' ? act() : pause())
$('help').onclick = () => {
  help = !help
  $('help').setAttribute('aria-pressed', String(help))
  if (s.mode === 'lost' && !target) note()
  render()
}
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey || $('movie').open || e.target.matches('input')) return
  if (['KeyP', 'Escape'].includes(e.code)) {
    if (e.repeat) return
    if (s.mode === 'paused') act()
    else pause()
  } else if (['Space', 'ArrowUp', 'Enter'].includes(e.code)) {
    if (e.code !== 'ArrowUp' && e.target.closest('button:not(#action),a')) return
    e.preventDefault()
    if (!e.repeat) act()
  }
})
window.addEventListener('blur', pause)
window.addEventListener('pagehide', () => {
  pause()
  stop()
})
window.addEventListener('pageshow', () => {
  last = null
  request()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause()
    stop()
  } else {
    last = null
    request()
  }
})
new ResizeObserver(() => {
  view.size()
  render()
}).observe($('forest'))
reduced.addEventListener('change', () => {
  fx = []
  render()
  request()
})
$('share').onclick = async () => {
  const state = s,
    r = score()
  const url = new URL('./#run-' + r.m + '-' + r.n, location.href).href
  const text =
    'I got ' +
    format(r) +
    ' on Firefly Run. Can you ' +
    (r.m === END && r.n === LIGHTS ? 'match' : 'beat') +
    ' it?'
  if (navigator.share) {
    try {
      await navigator.share({ url, text })
      return
    } catch (err) {
      if (err.name === 'AbortError') return
    }
  }
  if (state !== s) return
  try {
    await navigator.clipboard.writeText(url)
    if (state === s) $('status').textContent = 'Challenge link copied.'
  } catch {
    if (state !== s) return
    const input = $('manual')
    input.value = url
    input.hidden = false
    input.focus()
    input.select()
    $('status').textContent = 'Copy this link to challenge a friend.'
  }
}
const video = $('clip')
$('watch').onclick = () => {
  pause()
  stop()
  $('movie').showModal()
  video.currentTime = 0
  video.play().catch(() => {})
}
$('close').onclick = () => $('movie').close()
$('movie').onclose = () => {
  video.pause()
  request()
}
screen()
render()
request()
if ('serviceWorker' in navigator && !navigator.connection?.saveData) {
  window.addEventListener('load', () => {
    const format =
      !video.canPlayType('video/mp4; codecs="avc1.640016"') &&
      video.canPlayType('video/webm; codecs="vp9"')
        ? 'webm'
        : 'mp4'
    navigator.serviceWorker
      .register('../../sw.js?clip=' + format, { scope: '../../', updateViaCache: 'none' })
      .catch(() => {})
  })
}
