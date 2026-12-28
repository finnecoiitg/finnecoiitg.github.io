// Sections with class "scene" are windows onto the landscape. This keeps the landscape showing
// whichever one is in the middle of the screen, and rests it when none is.
import { world, camOf } from './world.js'

export function scenes(root) {
  const list = [...root.querySelectorAll('.scene')]
  let last
  const sync = () => {
    const H = innerHeight, all = list.map((n) => ({ n, r: n.getBoundingClientRect() })).filter(({ r }) => r.bottom > 0 && r.top < H)
    world.on(all.length > 0)
    if (!all.length) return
    const best = all.reduce((a, b) => (Math.abs((a.r.top + a.r.bottom - H) / 2) - a.r.height / 2 < Math.abs((b.r.top + b.r.bottom - H) / 2) - b.r.height / 2 ? a : b)).n
    const art = best.dataset.art, place = best.dataset.place || camOf[art] || 'right', key = art + place
    if (key === last) return
    last = key; world.show(art); world.place(place)
  }
  root.addEventListener('scroll', sync, { passive: true })
  return { sync }
}
