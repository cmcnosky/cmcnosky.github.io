// Original two-part browser course. Units are screen coordinates on a
// 420 × 512 field. An integer tick counter keeps the same jump at 30–144 Hz.
export const WIDTH = 420,
  HEIGHT = 512,
  FLOOR = 433,
  ANCHOR = 109
export const SCALE = 20,
  SUMMER = 150,
  END = 180,
  HZ = 120
export const COUNTDOWN = 3 * HZ
const spring = { ticks: 82, rise: 94 },
  summer = { ticks: 86, rise: 99 }
// Each pair is a distance (m) and a bamboo height. These are our own beats.
// Leave a quiet space either side of the season boundary.
const layout = [
  [27, 31],
  [37, 40],
  [46.5, 27],
  [57, 46],
  [67, 37],
  [77, 29],
  [88.5, 46],
  [99, 37],
  [110, 46],
  [121, 30],
  [132, 41],
  [143, 34],
  [155.5, 46],
  [167.5, 49],
]
export const LIGHTS = layout.length
export const metres = (s) => Math.floor(s.x / SCALE)
export function course() {
  return {
    mode: 'ready',
    remaining: COUNTDOWN,
    steps: 0,
    x: 0,
    y: 0,
    age: 0,
    arc: spring,
    phase: 0,
    landing: 0,
    buffer: 0,
    lights: 0,
    summer: false,
    change: 0,
    remainder: 0,
    plants: layout.map(([m, h], i) => ({
      x: m * SCALE,
      h,
      light: m * SCALE + [19, -8, -14, 10][i % 4],
      level: (m < SUMMER ? 107 : 112) - (i % 3) * 2,
      got: false,
      passed: false,
    })),
  }
}
export function start(s) {
  s.mode = 'countdown'
}
export function speed(s) {
  return s.summer ? 262 : 202.5 + 0.0165 * s.x
}
export function nextPlant(s) {
  return s.plants.find((b) => !b.passed)
}
export function hint(s) {
  if (s.mode !== 'running' || s.age) return false
  const b = nextPlant(s)
  if (!b) return false
  const dt = (b.x - s.x) / speed(s)
  return dt >= 0.22 && dt <= 0.515
}
export function tap(s, notify) {
  if (s.mode !== 'running') return
  if (s.age) {
    // Queue only taps in the last 75 ms of descent.
    if (s.arc.ticks - (s.age - 1) <= 9) s.buffer = 10
    return
  }
  s.arc = s.summer ? summer : spring
  s.age = 1
  s.buffer = 0
  s.landing = 0
  notify('jump')
}
export function advance(s, seconds, notify) {
  s.remainder += seconds * HZ
  while (s.remainder >= 1 - 1e-9 && (s.mode === 'running' || s.mode === 'countdown')) {
    s.remainder -= 1
    if (s.mode === 'countdown') {
      if (--s.remaining === 0) {
        s.mode = 'running'
        notify('go')
      }
      continue
    }
    s.steps++
    s.x = Math.min(s.x + speed(s) / HZ, END * SCALE)
    s.landing = Math.max(s.landing - 1, 0)
    s.change = Math.max(s.change - 1, 0)
    s.buffer = Math.max(0, s.buffer - 1)
    if (!s.summer && s.x >= SUMMER * SCALE) {
      s.summer = true
      s.change = HZ
      notify('summer')
    }
    if (s.age) {
      // Lock the arc at takeoff. A season change cannot move a landing midair.
      s.phase = s.age / s.arc.ticks
      s.y = 4 * s.arc.rise * s.phase * (1 - s.phase)
      s.age++
      if (s.phase >= 1) {
        s.age = 0
        s.phase = 0
        s.landing = 11
        notify('land')
        if (s.buffer) tap(s, notify)
      }
    }
    for (const b of s.plants) {
      const dx = b.x - s.x
      if (dx > 60) break
      if (dx < -60) continue
      // Test the centre of the animal, excluding the ribbon, tail and leaves.
      if (Math.abs(dx) < 18 && s.y < b.h - 4) {
        s.mode = 'lost'
        notify('lost', b)
        return
      }
      if (!b.got && ((b.light - s.x - 3) / 16) ** 2 + ((s.y + 18 - b.level) / 14) ** 2 <= 1) {
        b.got = true
        s.lights++
        notify('light', b)
      }
      if (!b.passed && dx < -18) {
        b.passed = true
        notify('passed', b)
      }
    }
    if (s.x === END * SCALE) {
      s.mode = 'won'
      notify('won')
    }
  }
}
