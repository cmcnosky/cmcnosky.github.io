// All actors are drawn in logical course coordinates. The illustration stays
// fixed behind the canvas so the sky and far mountains stay off the rendering loop.
import { LENGTH, SCALE, RUNNER } from './course.js'
const FLOOR = 299,
  PI = Math.PI
const ink = '#162d24',
  fur = '#fff9e9',
  red = '#e44315',
  gold = '#ffb934'
const sin = Math.sin,
  cos = Math.cos
export function painter(canvas) {
  const c = canvas.getContext('2d')
  const size = () => {
    const scale = Math.min(3, Math.max(1.5, ((window.devicePixelRatio || 1) * canvas.clientWidth) / 400))
    canvas.width = Math.round(400 * scale)
    canvas.height = Math.round(360 * scale)
    c.setTransform(canvas.width / 400, 0, 0, canvas.height / 360, 0, 0)
    c.lineJoin = 'round'
    c.lineCap = 'round'
  }
  size()
  function shape(path, fill, edge, width = 1) {
    if (fill) {
      c.fillStyle = fill
      c.fill(path)
    }
    if (edge) {
      c.strokeStyle = edge
      c.lineWidth = width
      c.stroke(path)
    }
  }
  const paths = new Map()
  function path(d, ...style) {
    if (!paths.has(d)) paths.set(d, new Path2D(d))
    shape(paths.get(d), ...style)
  }
  function ellipse(x, y, rx, ry, fill, angle = 0, stroke = null, weight = 1) {
    c.beginPath()
    c.ellipse(x, y, rx, ry, angle, 0, PI * 2)
    c.fillStyle = fill
    c.fill()
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = weight
      c.stroke()
    }
  }
  function box(x, y, w, h, fill, r = 0, stroke = null, line = 1) {
    if (!r && !stroke) {
      c.fillStyle = fill
      c.fillRect(x, y, w, h)
      return
    }
    c.beginPath()
    if (c.roundRect) c.roundRect(x, y, w, h, r)
    else c.rect(x, y, w, h)
    c.fillStyle = fill
    c.fill()
    if (stroke) {
      c.lineWidth = line
      c.strokeStyle = stroke
      c.stroke()
    }
  }
  function at(x, y, draw, rot = 0) {
    c.save()
    c.translate(x, y)
    if (rot) c.rotate(rot)
    draw()
    c.restore()
  }
  function text(t, x, y, font, color) {
    c.font = font
    c.fillStyle = color
    c.textAlign = 'center'
    c.fillText(t, x, y)
  }
  function railcar(front) {
    at(front, 201, () => {
      for (let i = 0; i < 3; i++) {
        at(-i * 262, 0, () => {
          box(-265, -1, 12, 19, '#32493b', 2)
          box(-257, 17, i ? 252 : 206, 6, '#283b31', 3)
          box(-240, 20, 33, 5, '#152a22', 2)
          box(-107, 20, 33, 5, '#152a22', 2)
          if (i) box(-261, -16, 260, 34, '#f9edd0', 5, '#235244', 1.6)
          else
            path(
              'M-260 -12 Q-260 -16 -254 -16 L-77 -16 Q-46 -16 -20 0 L-4 9 Q3 16 -7 18 L-260 18Z',
              '#fff1cf',
              '#214439',
              1.6,
            )
          box(-259, 10, i ? 257 : 233, 6, '#d3c5a1')
          if (!i) path('M-70 -14 Q-48 -16 -19 2H-49Q-55 -1 -70 -14Z', '#1e4136')
          if (!i) path('M-46 -9L-30 -1L-40 -1L-54 -9Z', '#709884')
          if (!i) path('M-54 5Q-32 6 -5 14L-48 10Z', red)
          box(-260, 5, i ? 258 : 210, 4, '#e7541d')
          for (let x = -217; x < (i ? -24 : -80); x += 24) {
            box(x, -9, 18, 10, '#285348', 3)
            box(x + 2, -8, 14, 2, '#7da08c')
          }
          for (let x of [-252, i ? -27 : -95]) {
            box(x, -12, 14, 29, '#00000000', 2, '#716846', 0.75)
            box(x + 3, -9, 8, 11, '#234238', 2)
          }
          if (!i) ellipse(-12, 9, 4, 1.8, '#fff8a9', 0.15)
        })
      }
    })
  }
  function clock(x) {
    at(x, 168, () => {
      box(-3, 6, 6, 103, '#24553e')
      box(-6, 72, 12, 30, '#164231', 2)
      box(-8, 80, 16, 18, '#183c2e', 2)
      box(-2.5, -32, 5, 15, '#213d30')
      ellipse(0, -33, 4, 4, '#34543a')
      ellipse(0, 0, 24, 24, '#1d3c30')
      ellipse(0, 0, 20, 20, '#ffedc5', 0, '#daa352', 1.1)
      for (let j = 0; j < 12; j++) at(0, 0, () => box(-0.8, -18, 1.6, 3.4, '#223c2d'), (j * PI) / 6)
      path('M-9 -7L0 0 12 -9', null, ink, 2.4)
      ellipse(0, 0, 2.4, 2.4, red)
    })
  }
  function scenery(m, calm) {
    const offset = m * SCALE
    const motion = calm ? 0 : offset
    // Trestle, sleepers, distant train, station clocks and near platform.
    for (let i = 0; i < 6; i++) {
      const x = i * 104 - ((motion * 0.26) % 104)
      at(x, 225, () => path('M-55 1L-54 16Q-13 16 -10 59H10Q13 16 54 16L55 1Z', '#51775c'))
    }
    box(0, 222, 400, 5, '#c4b794')
    box(0, 226, 400, 5, '#305846')
    if (!calm && m < 28) railcar(304 + offset * 1.76)
    if (m > 104 || calm) {
      const travel = (m - 104) / 46
      const x = calm ? 330 : 355 - 460 * Math.pow(1 - travel, 1.52)
      railcar(x)
    }
    for (let x = 41 - ((motion * 0.51) % 501); x < 445; x += 501) if (x > -38) clock(x)
    box(0, 245, 400, 4, '#31533e')
    box(0, 250, 400, 1, '#aac099')
    for (let x = -(motion * 0.6) % 41; x <= 400; x += 41) box(x, 249, 4, 28, '#3e644a')
    box(0, 261, 400, 3, '#4d6c46')
    box(0, 265, 400, 36, '#daca99')
    box(0, 265, 400, 3, '#978858')
    box(0, 273, 400, 2, '#ecd6a2')
    for (let x = -(offset % 64); x <= 410; x += 64) box(x, 275, 1, 25, '#c1ad7a')
    box(0, 298, 400, 9, '#123d30')
    box(0, 300, 400, 2, '#eab452')
    box(0, 307, 400, 53, '#24523f')
    for (let row = 0; row < 4; row++) {
      const y = 307 + row * 16
      box(0, y, 400, 1.5, '#193e31')
      for (let x = -((offset + row * 24) % 49); x <= 400; x += 49) {
        box(x, y, 2, 16, '#193e31')
        box(x + 2, y + 2, 46, 2, '#366149')
        box(x + 4, y + 4, 6, 1, '#527258')
      }
    }
    for (let x = -(offset % 32); x < 400; x += 32) box(x, 302, 19, 4, '#ffcc65')
    // Sprays of leaves along the underside, out of the collision lane.
    for (let x = 12 - ((motion * 1.1) % 105); x < 460; x += 105) {
      for (let k = 0; k < 8; k++) {
        const a = k * 1.11 + 1.9
        ellipse(
          x + 19 * cos(a),
          363 + 15 * sin(a),
          15 + (k % 2) * 7,
          4.5,
          ['#0d3226', '#547739', '#7f933d', '#143f2e'][k % 4],
          a,
        )
      }
    }
    const goal = (LENGTH - m) * SCALE + RUNNER
    if (goal < 450) {
      const post = goal + 43
      at(post, 0, () => {
        box(-2, 149, 4, 119, ink)
        box(-30, 150, 60, 24, ink, 5, fur, 1.6)
        text('150 m', 0, 167, '16px Poster', fur)
        path('M0 144L0 119L27 131Z', red, ink, 1.5)
      })
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 2; j++) box(goal + j * 7, 267 + i * 6, 7, 6, (i + j) % 2 ? fur : ink)
    }
  }
  function suitcase(x, item) {
    const w = item.w,
      h = item.h
    at(x, FLOOR, () => {
      ellipse(1, 0, w * 0.68, 3.2, '#25150040')
      box(-6, -h - 5, 12, 8, '#efd098', 3, ink, 2.5)
      box(-w / 2, -h, w, h - 1, item.tint, 4, ink, 2)
      box(-w / 2 + 1.7, -h + 2, w - 3.4, 3, '#ffb35a', 1)
      box(-w / 2 + 1, -6, w - 2, 4, '#8b391d', 1)
      for (const a of [-1, 1]) {
        box(a * w * 0.28 - 1.8, -h, 3.6, h - 2, '#682f1c', 1)
        box(a * w * 0.28 - 2.4, -h * 0.59, 4.8, 4, gold, 0.7, ink, 0.7)
      }
      at(
        1,
        -h * 0.48,
        () => {
          box(-4, -4, 8, 7, '#ffedbc', 0.8)
          box(-2, -2, 4, 1.8, '#ab371c')
        },
        -0.34,
      )
    })
  }
  function ticket(x, y, a) {
    at(
      x,
      y,
      () => {
        ellipse(0, 0, 21, 21, '#fff2b346')
        path('M-13 -9H13V-3Q8 0 13 3V9H-13V3Q-8 0 -13 -3Z', '#ffbc33', '#fff6d1', 5)
        path('M-13 -9H13V-3Q8 0 13 3V9H-13V3Q-8 0 -13 -3Z', null, '#773009', 1.65)
        path('M-1 -6L.8 -2 5 -1.3 2 1.3 2.7 5.7 -1 3.6 -4.8 5.7 -4 1.3 -7 -1.3 -2.8 -2Z', '#943610')
        for (let j = -7; j < 8; j += 4) box(7, j, 1, 2, '#ac5016')
        path('M10 -17L11 -14L14 -13L11 -12L10 -9L9 -12L6 -13L9 -14Z', '#fff5af')
      },
      a,
    )
  }
  function panda(s, t, calm) {
    const { height, mode, travel, air } = s
    const running = mode === 'running',
      leap = height > 0
    const stride = travel / 10.3,
      sprint = running && !leap
    const time = calm ? 0 : t
    const bob = sprint ? Math.abs(sin(stride)) * 3 : leap ? 0 : sin(time * 3) * 0.85
    const foot = FLOOR - height
    const end = mode === 'won' ? (calm ? 1 : Math.min(1, s.after * 1.7)) : 0
    const x = RUNNER + end * 44
    ellipse(x, FLOOR - 1, Math.max(13, 27 - height * 0.13), 3.2, '#19271655')
    const lean = leap ? -0.3 * cos(air * PI) : mode === 'lost' ? 0.18 : 0
    const lift = s.landing > 0 ? (3 * s.landing) / 0.1 : 0
    at(
      x,
      foot - 22 - bob + lift,
      () => {
        const black = '#192720',
          cream = '#fff6e0'
        const limb = (hip, angle, length, shade) =>
          at(
            hip,
            2,
            () => {
              box(-5, 0, 10, length, shade, 5)
              ellipse(2, length - 0.5, 6.7, 4.8, shade, -0.06)
              if (leap) {
                ellipse(6, length - 1, 2.2, 1.7, '#be9468')
              }
            },
            angle,
          )
        const swing = sprint ? 0.89 * sin(stride) : 0
        limb(-12, leap ? 0.72 : 0.15 - swing, 14, '#324037')
        limb(12, leap ? -0.96 : -0.1 + swing, 14, '#324037')
        ellipse(-23, -2, 6, 5.5, cream, 0, black, 1.6)
        ellipse(-3, 0, 22.8, 15.5, cream, -0.15, black, 1.9)
        path('M-23 5 Q-15 13 7 8 L13 9 Q4 19 -12 14Q-22 11 -23 5Z', '#e1c79d')
        ellipse(9, -2, 9, 14, black, 0.12)
        limb(-12, leap ? 1.08 : 0.13 + swing, 15.5, black)
        limb(11, leap ? -1.22 : -0.18 - swing, 16.3, black)
        // Two tapered cloth ribbons, attached at the collar, lag the jump.
        for (let j = 0; j < 2; j++) {
          const n = 48 - j * 10
          c.beginPath()
          for (let q = 0; q <= n; q++) {
            const f = q / n
            const y =
              -10 -
              j * 2 +
              (j ? -13 : -2) * f +
              (sin(time * 12 - f * 7 + j) * 4 + cos(air * PI) * 6 * (leap ? 1 : 0)) * f
            c.lineTo(8 - q, y - 4 * (1 - f * 0.86))
          }
          for (let q = n; q >= 0; q--) {
            const f = q / n
            const y =
              -10 -
              j * 2 +
              (j ? -13 : -2) * f +
              (sin(time * 12 - f * 7 + j) * 4 + cos(air * PI) * 6 * (leap ? 1 : 0)) * f
            c.lineTo(8 - q, y + 4 * (1 - f * 0.86))
          }
          c.closePath()
          c.fillStyle = j ? '#ff5518' : '#c9320c'
          c.fill()
        }
        ellipse(13, -7, 13, 5, red, 0.16, '#9f300d', 0.9)
        at(
          15,
          -20,
          () => {
            ellipse(8, -14, 6, 6, black)
            ellipse(0, 0, 17.8, 16, cream, 0.08, black, 1.9)
            ellipse(-12, -12, 6.7, 6.7, black)
            ellipse(-12.6, -12.6, 3.4, 3.5, '#344239')
            ellipse(-4.1, -1, 5.1, 7.1, black, 0.63)
            ellipse(10, -3.7, 3.2, 5.3, black, -0.27)
            if (mode === 'lost' || (time % 4.7 > 4.56 && !leap)) {
              path('M-6 -1L-2 0M9 -3L11 -3', null, cream, 1.7)
            } else {
              ellipse(-2.3, -2.4, 1.7, 2.1, 'white')
              ellipse(11, -4, 1.1, 1.5, 'white')
            }
            ellipse(13, 1, 3.7, 2.5, black, -0.15)
            path(mode === 'lost' ? 'M5 8Q9 4 13 7' : 'M4 4Q8 10 13 3', null, black, 1.6)
            ellipse(-6, 6, 2.9, 1.4, '#efad74', 0.13)
          },
          -lean * 0.66,
        )
      },
      lean,
    )
  }
  function render(s, calm) {
    c.clearRect(0, 0, 400, 360)
    const t = s.time
    scenery(s.travel / SCALE, calm)
    for (const item of s.cases) {
      const x = RUNNER + item.x - s.travel
      if (x < -36 || x > 436) continue
      if (s.mode === 'ready' && item === s.cases[0]) {
        for (let i = 1; i < 12; i++) {
          let f = i / 12
          if (Math.abs(f - 0.5) < 0.13) continue
          ellipse(
            RUNNER + f * 152,
            FLOOR - 20 - 4 * f * (1 - f) * 94,
            2.25,
            2.25,
            '#fff8d3',
            0,
            '#35563b',
            0.7,
          )
        }
      }
      suitcase(x, item)
      if (!item.got)
        ticket(
          x,
          FLOOR - 116 + (calm ? 0 : 2.7 * sin(4 * t + item.x)),
          -0.2 + (calm ? 0 : 0.1 * sin(t * 3)),
        )
    }
    panda(s, t, calm)
    for (const p of s.particles) {
      c.globalAlpha = Math.min(1, p.ttl * 4)
      at(p.x, p.y, () => box(-p.w / 2, -p.h / 2, p.w, p.h, p.color, 1.2), p.rot)
    }
    c.globalAlpha = 1
  }
  return { size, render }
}
