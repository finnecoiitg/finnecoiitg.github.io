// The FEC mark as geometry, so it stays sharp at any size.
export const SLOPE = 47 / 80 // rise of the bars
export const BARS = [
  [[49, 82], [129, 35], [121, 78], [49, 120]],
  [[49, 130], [113.5, 92], [101.5, 140], [49, 168]],
]
export const TICK = [[50.5, 182], [80.5, 163], [80.5, 204]]
export const BOX = { x: 49, y: 35, w: 80, h: 169, cx: 89, cy: 119.5 }
export const HEART = { x: 86, y: 79.5, r: 15 } // widest point of the top bar

const d = (p) => 'M' + p.map((q) => q.join(' ')).join('L') + 'Z'
export const barsPath = BARS.map(d).join('')
export const tickPath = d(TICK)
export const markSVG = `<svg viewBox="49 35 80 169" aria-hidden="true"><path class="mark-a" d="${d(BARS[0])}"/><path class="mark-b" d="${d(BARS[1])}"/><path class="mark-t" d="${tickPath}"/></svg>`

export function inside(poly, x, y) {
  let hit = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}
