// Ties each section's object to the scroll. Position is the only input, so up is exactly down in reverse.
import { world } from './world.js'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
let ids = 0
export function scenes(root) {
  const list = [...root.querySelectorAll('.scene')].map((s) => ({ s, key: 's' + ids++, words: s.querySelector(':scope > [data-scrub]') }))
  const sync = () => {
    const H = innerHeight, near = []
    for (const { s, key, words } of list) {
      const r = s.getBoundingClientRect(), off = (r.top > 0 ? r.top : r.bottom < H ? r.bottom - H : 0) / H // 0 while the section fills the screen
      if (Math.abs(off) > 1.3) continue
      near.push({ key, art: s.dataset.art, off, middle: s.dataset.seat === 'middle', turn: +(s.dataset.turn || 0), way: +(s.dataset.way || 1) })
      if (words) words.style.opacity = 1 - clamp((Math.abs(off) - 0.25) / 0.55, 0, 1)
    }
    world.place(near)
  }
  root.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync)
  return { sync, stop() { root.removeEventListener('scroll', sync); removeEventListener('resize', sync) } }
}
