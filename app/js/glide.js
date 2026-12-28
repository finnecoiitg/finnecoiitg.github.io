// A mouse wheel moves in big steps. This makes each step smaller and joins them into one calm movement.
// Touch, keyboard and scrollbar stay native.
import { reduced } from './util.js'
const POWER = 0.6, MOST = 80 // share of the normal distance, and the most one notch may move the page, in pixels
export function glide() {
  if (reduced || matchMedia('(pointer: coarse)').matches) return
  const root = document.scrollingElement
  let to = 0, at = 0, raf = 0, prev = 0
  const run = (ms) => {
    const dt = Math.min(0.05, (ms - prev) / 1000); prev = ms
    at += (to - at) * (1 - Math.exp(-dt * 9)); if (Math.abs(to - at) < 0.5) at = to
    root.scrollTop = at; raf = at === to ? 0 : requestAnimationFrame(run)
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0 }
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.body.classList.contains('menu-open')) return
    e.preventDefault()
    if (!raf) { at = to = root.scrollTop; prev = performance.now(); raf = requestAnimationFrame(run) }
    const by = e.deltaY * (e.deltaMode === 1 ? 32 : 1) * POWER
    to = Math.max(0, Math.min(root.scrollHeight - innerHeight, to + Math.max(-MOST, Math.min(MOST, by))))
  }, { passive: false })
  addEventListener('pointerdown', stop); addEventListener('keydown', stop); addEventListener('hashchange', stop); addEventListener('popstate', stop)
}
