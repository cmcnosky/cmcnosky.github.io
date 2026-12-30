import { WIDTH as W, HEIGHT as H, ANCHOR as X, FLOOR as ground, HZ, END, SCALE } from './course.js'

const { sin, cos, PI } = Math
const tau = 2 * PI
const clamp = (x) => Math.min(1, Math.max(0, x))
const jitter = (i) => Math.abs(Math.sin(i * 127.3 + 12.4) * 1987.6) % 1

// Draw the still landscape once per size. Only the small foreground layers
// have to be redrawn during a run. The two skies crossfade at the season turn.
function landscape(canvas, summer) {
  const tile = document.createElement('canvas')
  tile.width = canvas.width
  tile.height = canvas.height
  const c = tile.getContext('2d')
  c.scale(tile.width / W, tile.height / H)
  const sky = c.createLinearGradient(0, 0, 0, H)
  const stops = summer
    ? ['#0d3542', '#24605d', '#75a580', '#c3ca84']
    : ['#132d40', '#28495e', '#40677b', '#83a9a7']
  stops.forEach((color, i) => sky.addColorStop([0, 0.37, 0.68, 1][i], color))
  c.fillStyle = sky
  c.fillRect(0, 0, W, H)
  const x = summer ? 300 : 304,
    y = summer ? 132 : 151
  const halo = c.createRadialGradient(x, y, 3, x, y, 138)
  halo.addColorStop(0, summer ? '#ffe69968' : '#b7e4da35')
  halo.addColorStop(1, '#badad400')
  c.fillStyle = halo
  c.fillRect(0, 0, W, H)
  c.fillStyle = summer ? '#ffecb9' : '#d2f0dc'
  c.beginPath()
  c.arc(x, y, summer ? 31 : 26, 0, tau)
  c.fill()
  c.fillStyle = summer ? '#39646277' : '#33536877'
  for (let i = 0; i < 3; i++) {
    c.beginPath()
    c.ellipse(x + 30 - i * 36, y + 15 + i * 6, 48, 2 + i * 0.5, 0, 0, tau)
    c.fill()
  }
  for (let layer = 0; layer < 3; layer++) {
    c.fillStyle = (summer ? ['#3f7972', '#28645c', '#1d514e'] : ['#335769', '#264b5b', '#193e50'])[layer]
    c.beginPath()
    c.moveTo(0, ground)
    for (let u = 0; u <= W; u += 2) {
      const top =
        242 +
        layer * 55 +
        48 * sin(u * 0.018 + layer * 2) +
        15 * sin(u * 0.036 + layer * 6) +
        5 * cos(u * 0.13 + layer)
      c.lineTo(u, top - jitter(u + layer) * 5)
    }
    c.lineTo(W, ground)
    c.closePath()
    c.fill()
  }
  const mist = c.createLinearGradient(0, 215, 0, 420)
  mist.addColorStop(0, '#95bbae00')
  mist.addColorStop(0.58, summer ? '#89c09553' : '#69a5b12a')
  mist.addColorStop(1, '#8fbaad00')
  c.fillStyle = mist
  c.fillRect(0, 215, W, 210)
  return tile
}
export function painter(canvas) {
  const c = canvas.getContext('2d', { alpha: false })
  let cold, warm
  function size() {
    const scale = Math.min(2.65, Math.max(1.3, ((devicePixelRatio || 1) * canvas.clientWidth) / W))
    canvas.width = Math.round(W * scale)
    canvas.height = Math.round(H * scale)
    c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0)
    c.lineCap = 'round'
    c.lineJoin = 'round'
    cold = landscape(canvas, false)
    warm = landscape(canvas, true)
  }
  function ellipse(x, y, w, h, color, angle = 0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, w, h, angle, 0, tau)
    c.fill()
  }
  function rect(x, y, w, h, fill) {
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
  }
  function stroke(x, y, x1, y1, color, width) {
    c.strokeStyle = color
    c.lineWidth = width
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x1, y1)
    c.stroke()
  }
  function branch(x, y, d, scale, color) {
    c.save()
    c.translate(x, y)
    c.scale(d * scale, scale)
    stroke(0, 0, 30, -15, color, 1.4)
    for (const [a, b, r] of [
      [14, -13, -1.1],
      [25, -11, 0.42],
      [27, -20, -0.79],
      [38, -17, -0.15],
      [34, -10, 0.82],
    ]) {
      ellipse(a, b, 10, 2.4, color, r)
    }
    c.restore()
  }
  function grove(offset, t, summer) {
    // Bamboo behind the trail is taller, cooler and much fainter than hazards.
    for (let row = 0; row < 2; row++) {
      const span = row ? 62 : 34
      const shift = offset * (row ? 0.24 : 0.105)
      const start = Math.floor(shift / span)
      for (let k = start - 1; k <= start + W / span + 2; k++) {
        const v = k + 91 * row
        const x = k * span - shift + span * 0.46 * jitter(v)
        const top = 95 + jitter(v + 12) * 207
        const color = (summer ? ['#6db69555', '#72b79489'] : ['#5f9c914a', '#61ac9380'])[row]
        const w = row ? 5.5 : 3.1
        rect(x, top, w, ground - top, color)
        for (let py = top + 41; py < ground; py += 52) rect(x - 1, py, w + 2, 2.2, color)
        if (row) {
          branch(x + 2, top + 28, k % 2 ? 1 : -1, 0.63 + jitter(v) * 0.38, color)
          if (top < 174) branch(x + 2, top + 119, k % 2 ? -1 : 1, 0.69, color)
        }
      }
    }
    const veil = c.createLinearGradient(0, 280, 0, ground)
    veil.addColorStop(0, '#133c4500')
    veil.addColorStop(1, summer ? '#204941a3' : '#143545aa')
    c.fillStyle = veil
    c.fillRect(0, 280, W, ground - 280)
    for (let j = 0; j < 29; j++) {
      const x = (jitter(j * 31) * W + W * 10 - ((offset * 0.14) % W) + 4 * cos(j + t)) % W
      const y = 68 + ((jitter(j + 9) * 348 + t * (summer ? 12 : 91)) % 348)
      if (summer) ellipse(x, y, 2.9, 1.2, '#ffdfa8a8', t + j)
      else stroke(x, y, x - 1.5, y + 6 + jitter(j) * 6, '#c1e6d559', 1.45)
    }
    for (let i = 0; i < 10; i++) {
      const x = (i * 51 + W - ((offset * 0.38) % W) + 7 * sin(i + t * 0.51)) % W
      const y = 185 + jitter(i + 4) * 201 + 6 * sin(i + t * 1.5)
      ellipse(x, y, 1.6, 1.6, summer ? '#ffdd9c' : '#b2dcc5')
    }
  }
  function trail(offset, summer) {
    rect(0, ground, W, H - ground, summer ? '#184944' : '#163849')
    rect(0, ground, W, 2.8, summer ? '#b7d684' : '#87c4a1')
    rect(0, ground + 4, W, 2, '#0c253260')
    for (let k = 0; k < 13; k++) {
      const x = 38 * k - (offset % 38)
      rect(x, ground + 8, 20, 3, summer ? '#518369' : '#49786d')
      rect(x - 5, ground + 13, 9, 1, '#c7ffbf23')
    }
    for (let i = 0; i < 7; i++)
      branch(86 * i - 49 - (offset % 86), ground + 78, i % 2 ? 1 : -1, 0.65, '#081e2935')
  }
  function shoot(x, h, summer) {
    const y = ground - h
    const light = summer ? '#f0e578' : '#bcf595',
      main = summer ? '#b1d369' : '#79d896'
    ellipse(x, ground, 14, 2.6, '#0c222d8c')
    stroke(x, ground - 6, x, y + 5, '#143c3b', 17)
    stroke(x, ground - 6, x, y + 5, main, 13.6)
    rect(x - 5, y + 5, 3, h - 8, light)
    for (let r = y + 12; r < ground - 2; r += 15) {
      rect(x - 7, r, 14, 2, '#346957')
      rect(x - 7, r + 2, 14, 1.4, light)
    }
    ellipse(x, y + 3, 7.2, 3.4, light)
    ellipse(x + 10, y + 9, 10.8, 3.2, light, -0.34)
    ellipse(x - 8, y + 14, 7, 2.5, main, 0.6)
  }
  function light(x, y, t, summer) {
    const pulse = 0.5 + 0.5 * sin(t * 5 + x * 0.02)
    const color = summer ? '#ffeb9e' : '#c9ffbf'
    const a = c.createRadialGradient(x, y, 1, x, y, 17 + 3 * pulse)
    a.addColorStop(0, summer ? '#ffdd7de8' : '#aeffadcf')
    a.addColorStop(1, '#bdffad00')
    c.fillStyle = a
    c.fillRect(x - 21, y - 21, 42, 42)
    ellipse(x, y, 6.3, 6.3, color)
    ellipse(x - 1, y - 1, 3, 3, '#f7fff2')
    ellipse(x - 5, y - 6 - 2 * pulse, 4, 1.7, '#e5ffdaaf', 0.72)
    ellipse(x + 5, y - 6 - 2 * pulse, 4, 1.7, '#e5ffdaaf', -0.72)
  }
  // A compact version of the campaign panda. Separate limbs rotate at the
  // shoulder and hip, and the two red ribbons trail the body during a leap.
  function panda(s, t, still) {
    const lost = s.mode === 'lost'
    const stride = still || s.mode !== 'running' || s.y ? 0 : sin(s.x / 9)
    const tilt = s.y ? -0.19 * cos(s.phase * PI) : lost ? 0.11 : 0
    const swing = s.y ? 0.88 : stride * 0.78
    const squash = s.landing / 11
    const dark = '#101e24',
      fur = '#fff8e6'
    ellipse(X, ground - 1, 22 - s.y * 0.075, 3.2, '#031b258f')
    c.save()
    c.translate(X, ground - s.y - 16 - Math.abs(stride) * 1.5 + squash * 1.5)
    c.scale(1 + squash * 0.05, 1 - squash * 0.11)
    c.rotate(tilt)
    function leg(x, a, color) {
      const end = x + sin(a) * 10
      const y = 3.5 + cos(a) * 10
      stroke(x, 2, end, y, color, 6)
      ellipse(end + 0.7, y, 3.8, 2.6, color)
    }
    leg(-10, swing, '#28373b')
    leg(8, -swing, '#28373b')
    ellipse(-20, -3, 4, 4, fur)
    ellipse(-5, -1, 14.5, 10.2, fur, -0.11)
    ellipse(-13, -1, 4.8, 8.5, dark, 0.27)
    ellipse(4, -1, 5.8, 10, dark)
    leg(-11, -swing, dark)
    leg(7, swing, dark)
    for (let k = 0; k < 2; k++) {
      c.beginPath()
      c.moveTo(6, -5)
      c.quadraticCurveTo(-4, -14, -17 + k * 5, -9 + sin(t * 10 + k * 2) * 2 - k * 6)
      c.quadraticCurveTo(-3, -8, 4, -2)
      c.fillStyle = k ? '#ff874e' : '#f25837'
      c.fill()
    }
    ellipse(10, -6, 8, 4, '#fa6039', 0.25)
    c.translate(13, -11)
    c.rotate(-tilt * 0.6)
    ellipse(6, -8, 4, 4, dark)
    ellipse(0, 0, 11.3, 10.2, fur, 0.08)
    ellipse(-7, -8, 4.5, 4.4, dark)
    ellipse(-2, -0.6, 3.5, 4.8, dark, 0.55)
    ellipse(6, -2, 2, 3.4, dark, -0.4)
    if (!lost && t % 4.5 < 4.38) {
      ellipse(-1, -1.5, 1.2, 1.5, 'white')
      ellipse(6.6, -2.5, 0.75, 1, 'white')
    } else stroke(-3, -0.5, -1, -0.3, fur, 1)
    ellipse(9, 1.2, 2.4, 1.6, dark, -0.12)
    c.strokeStyle = dark
    c.lineWidth = 1.2
    c.beginPath()
    c.moveTo(3, 4)
    c.quadraticCurveTo(6, lost ? 2 : 7, 8, 3)
    c.stroke()
    c.restore()
  }
  function render(s, clock, still, fx) {
    const t = still ? 0 : clock
    const offset = still ? 0 : s.x
    const ready = s.mode === 'ready'
    const dim = s.mode === 'countdown'
    const mix = s.summer ? (still ? 1 : clamp(1 - (s.change / HZ) * 1.7)) : 0
    c.drawImage(cold, 0, 0, W, H)
    if (mix) {
      c.globalAlpha = mix
      c.drawImage(warm, 0, 0, W, H)
      c.globalAlpha = 1
    }
    grove(offset, t, s.summer)
    trail(offset, s.summer)
    if (ready) {
      shoot(215, 38, false)
      shoot(384, 49, false)
      light(224, ground - 104 + sin(t) * 3, t, false)
      light(368, ground - 112 + cos(t) * 3, t, false)
    }
    for (const b of s.plants) {
      const x = b.x - s.x + X
      if (x < -45 || x > W + 45) continue
      shoot(x, b.h, s.summer)
      if (!b.got) light(X + b.light - s.x, ground - b.level + 2 * sin(4 * t + b.x), t, s.summer)
    }
    const finish = END * SCALE - s.x + X
    if (finish < W + 25) {
      for (let j = 0; j < 8; j++)
        for (let k = 0; k < 2; k++)
          rect(finish + k * 5, ground - 40 + j * 5, 5, 5, (j + k) % 2 ? '#183d38' : '#fcf4ca')
    }
    if (dim) rect(0, 0, W, H, '#041018ce')
    panda(s, t, still)
    if (!still)
      for (const p of fx) {
        c.globalAlpha = clamp(p.life * 5)
        ellipse(p.x, p.y, p.size, p.size * 0.7, p.color, p.life * 7)
      }
    c.globalAlpha = 1
  }
  size()
  return { size, render }
}
