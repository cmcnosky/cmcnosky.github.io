// Course coordinates are independent of screen size and display refresh rate.
export const LENGTH = 150
export const SCALE = 20
export const RUNNER = 83
const finish = LENGTH * SCALE
const flight = 0.82
const step = 1 / 120
const bags = [
  [76, 28, 23],
  [407, 30, 28],
  [700, 28, 25],
  [962, 32, 30],
  [1320, 35, 32],
  [1584, 28, 26],
  [1900, 34, 35],
  [2170, 30, 32],
  [2510, 35, 37],
  [2820, 31, 34],
]
export function course() {
  return {
    mode: 'ready',
    travel: 0,
    time: 0,
    after: 0,
    height: 0,
    air: 0,
    landing: 0,
    buffered: 0,
    remainder: 0,
    tickets: 0,
    particles: [],
    cases: bags.map(([x, w, h], i) => ({
      x,
      w,
      h,
      got: false,
      tint: i % 3 === 2 ? '#eb7226' : '#d84219',
    })),
  }
}
export const metres = (s) => Math.floor(s.travel / SCALE)
const speed = (s) => 176 + (76 * s.travel) / finish
export function cue(s) {
  if (s.mode !== 'running' || s.air > 0) return false
  const next = s.cases.find((b) => b.x > s.travel)
  if (!next) return false
  const when = (next.x - s.travel) / speed(s)
  return when <= 0.59 && when >= 0.23
}
export function jump(s, notify) {
  if (s.air > 0) {
    // Accept one tap just before touchdown. Never jump again on a held key.
    if ((1 - s.air) * flight < 0.09) s.buffered = 0.1
    return
  }
  s.landing = 0
  s.buffered = 0
  s.air = Number.EPSILON
  notify('jump')
}
// Always advance in 1/120 s ticks. The renderer and sound effects never
// determine collisions, distance, ticket collection or the next obstacle.
export function advance(s, elapsed, notify) {
  s.remainder += elapsed
  while (s.remainder >= step && s.mode === 'running') {
    s.remainder -= step
    s.time += step
    s.travel = Math.min(finish, s.travel + speed(s) * step)
    s.landing = Math.max(0, s.landing - step)
    s.buffered = Math.max(0, s.buffered - step)
    if (s.air > 0) {
      s.air += step / flight
      if (s.air >= 1) {
        s.air = 0
        s.landing = 0.1
        notify('land')
        if (s.buffered > 0) jump(s, notify)
      }
      s.height = 4 * 88 * s.air * (1 - s.air)
    }
    for (const bag of s.cases) {
      const dx = bag.x - s.travel
      if (dx > 38) break
      if (dx < -38) continue
      // Ignore the scarf, handle and edge of the paws for forgiving landings.
      if (Math.abs(dx) < bag.w / 2 + 14 && s.height < bag.h - 5) {
        s.mode = 'lost'
        notify('lost')
        return
      }
      if (!bag.got && Math.abs(dx) < 13 && s.height >= 85) {
        bag.got = true
        s.tickets++
        notify('ticket')
      }
    }
    if (s.travel === finish) {
      s.mode = 'won'
      notify('won')
    }
  }
}
