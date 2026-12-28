// Sections with class "scene" show the 3D scene clearly. Over any other section it blurs and dims, so words are easy to read.
import { world } from './world.js'

export function scenes(root) {
  const list = [...root.querySelectorAll('.scene')]
  let dim = null
  const sync = () => {
    const H = innerHeight; let best = null, most = 0, all = 0
    for (const n of list) { const r = n.getBoundingClientRect(), part = (Math.min(H, r.bottom) - Math.max(0, r.top)) / H; all += Math.max(0, part); if (part > most) { most = part; best = { n, r } } }
    const d = all > 0.72 ? 0 : 1; if (d !== dim) world.dim(dim = d)
    if (!best) return
    world.show(best.n.dataset.art, { middle: best.n.dataset.seat === 'middle' })
    world.turn(best.n.dataset.still === undefined ? ((best.r.top + best.r.height / 2 - H / 2) / H) * -0.55 : 0) // it turns as you scroll past
  }
  root.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync)
  return { sync, stop() { removeEventListener('resize', sync) } }
}
