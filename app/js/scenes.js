// Every section has its own 3D formation, so the background changes in both scroll directions.
// "scene" sections show it clearly. "band" sections are for reading, so it steps back and dims.
import { world } from './world.js'

const behind = ['stream', 'orbit', 'columns'], clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export function scenes(root) {
  const list = [...root.querySelectorAll('.scene, .band')]
  let last = root.scrollTop, n = 0
  list.forEach((s) => { if (!s.dataset.art) s.dataset.art = behind[n++ % 3] })
  const sync = () => {
    const H = innerHeight; let best = null, near = 1e9, clear = 0
    for (const s of list) {
      const r = s.getBoundingClientRect(), gap = Math.max(r.top - H / 2, H / 2 - r.bottom, 0), scene = s.classList.contains('scene')
      const off = r.top > 0 ? r.top : r.bottom < H ? r.bottom - H : 0 // how far this section still is from filling the screen
      if (gap < near) { near = gap; best = { s, r, off } }
      if (scene) clear += Math.max(0, Math.min(H, r.bottom) - Math.max(0, r.top)) / H
      const words = scene && s.querySelector(':scope > [data-scrub]')
      if (words && r.top < H && r.bottom > 0) { const p = off / H; words.style.opacity = 1 - clamp((Math.abs(p) - 0.12) / 0.6, 0, 1); if (!s.dataset.lift) words.style.transform = `translate3d(0, ${(-p * 110).toFixed(1)}px, 0)` }
    }
    if (!best) return
    const { s, off } = best, still = s.classList.contains('band')
    world.show(s.dataset.art, { middle: s.dataset.seat === 'middle' })
    world.dim(1 - clamp((clear - 0.45) / 0.45, 0, 1))
    world.turn((s.dataset.turn ? +s.dataset.turn : 0) + (still ? 0 : off / H * -0.7)); world.lift(still ? 0 : off / H * -(s.dataset.lift || 0.7))
    const moved = root.scrollTop - last; last = root.scrollTop
    if (Math.abs(moved) < H / 2) world.kick(moved / H * -3.5)
  }
  root.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync)
  return { sync, stop() { removeEventListener('resize', sync) } }
}
