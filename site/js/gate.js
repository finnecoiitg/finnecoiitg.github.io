// Page transition: three slanted bands shut the screen, then the FEC mark is cut
// out of them and we fly through its top bar into the next page.
import gsap from '../vendor/gsap/index.js'
import { barsPath, tickPath, SLOPE, BOX, HEART } from './logo.js'
import { C } from './data.js'
import { reduced } from './util.js'

const canvas = document.getElementById('gate'), x = canvas.getContext('2d')
const mark = new Path2D(barsPath + tickPath)
const bands = [C.ink, C.green, C.ink]
const s = { a: 0, b: 0, c: 0, hole: 0, zoom: 0 }

function draw() {
  const dpr = Math.min(devicePixelRatio, 2), W = innerWidth, H = innerHeight
  if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr) }
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H)
  const ang = -Math.atan(SLOPE), L = W * Math.cos(ang) + H * Math.abs(Math.sin(ang)) + 4, T = W * Math.abs(Math.sin(ang)) + H * Math.cos(ang) + 4
  // middle band is just wide enough to frame the mark
  const mid = Math.min(T * 0.42, H * 0.5), cuts = [-T / 2, -mid / 2, mid / 2, T / 2]
  x.save(); x.translate(W / 2, H / 2); x.rotate(ang)
  ;[s.a, s.b, s.c].forEach((v, i) => {
    x.fillStyle = bands[i]
    x.fillRect(i === 1 ? L / 2 - L * v : -L / 2, cuts[i] - 0.5, L * v, cuts[i + 1] - cuts[i] + 1)
  })
  x.restore()
  if (!s.hole) return
  const k0 = (H * 0.46) / BOX.h, k1 = Math.hypot(W, H) / HEART.r, k = k0 * (k1 / k0) ** s.zoom * (0.8 + 0.2 * s.hole), e = Math.min(1, s.zoom * 1.7)
  x.save()
  x.translate(W / 2 + (HEART.x - BOX.cx) * k0 * (1 - e), H / 2 + (HEART.y - BOX.cy) * k0 * (1 - e))
  x.scale(k, k); x.translate(-HEART.x, -HEART.y)
  x.globalCompositeOperation = 'destination-out'; x.globalAlpha = s.hole; x.fill(mark)
  x.restore()
}

const set = (v) => { Object.assign(s, { a: v, b: v, c: v, hole: 0, zoom: 0 }); draw() }
export function startCovered() { canvas.style.display = 'block'; set(1) }

export function close() {
  canvas.style.display = 'block'
  if (reduced) { set(1); return gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 0.2 }) }
  set(0)
  return gsap.timeline({ onUpdate: draw })
    .to(s, { a: 1, duration: 0.5, ease: 'expo.inOut' }, 0)
    .to(s, { b: 1, duration: 0.5, ease: 'expo.inOut' }, 0.08)
    .to(s, { c: 1, duration: 0.5, ease: 'expo.inOut' }, 0.16)
}
export function open() {
  const done = () => { canvas.style.display = 'none'; canvas.style.opacity = 1 }
  if (reduced) return gsap.to(canvas, { opacity: 0, duration: 0.25, onComplete: done })
  return gsap.timeline({ onUpdate: draw, onComplete: done })
    .to(s, { hole: 1, duration: 0.3, ease: 'power3.out' })
    .to(s, { zoom: 1, duration: 0.8, ease: 'power3.in' }, 0.26)
}

// A row grows into its own page, and shrinks back on close.
export async function grow(from, to, colour) {
  const node = document.createElement('div'); node.className = 'grow'; node.style.background = colour
  document.body.append(node)
  const box = ({ left, top, width, height }) => ({ left, top, width, height })
  await gsap.fromTo(node, box(from), { ...box(to), duration: reduced ? 0.01 : 0.65, ease: 'expo.inOut' })
  return node
}
export const full = () => ({ left: 0, top: 0, width: innerWidth, height: innerHeight })
