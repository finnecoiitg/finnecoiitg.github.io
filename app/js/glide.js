// A mouse wheel moves in steps. This turns the steps into one glide. Touch, keyboard and scrollbar stay native.
import { reduced } from './util.js'
export function glide(node) {
  if (reduced || matchMedia('(pointer: coarse)').matches) return () => {}
  let to = 0, at = 0, raf = 0, prev = 0
  const run = (ms) => {
    const dt = Math.min(0.05, (ms - prev) / 1000); prev = ms
    at += (to - at) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(to - at) < 0.4) at = to
    node.scrollTop = at; raf = at === to ? 0 : requestAnimationFrame(run)
  }
  const wheel = (e) => {
    if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
    e.preventDefault()
    if (!raf) { at = to = node.scrollTop; prev = performance.now(); raf = requestAnimationFrame(run) }
    to = Math.max(0, Math.min(node.scrollHeight - node.clientHeight, to + e.deltaY * (e.deltaMode === 1 ? 32 : 1)))
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0 }
  node.addEventListener('wheel', wheel, { passive: false }); node.addEventListener('pointerdown', stop); addEventListener('keydown', stop)
  return () => { stop(); removeEventListener('keydown', stop) }
}
