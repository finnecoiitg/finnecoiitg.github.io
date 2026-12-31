import { achievements } from '../data.js'
import { draw, lead, link, head, pic } from '../parts.js'
import { foot } from '../foot.js'
import { el } from '../util.js'

const item = (a) => `<li class="win">${a.img ? `<a class="shot${a.img[1] / a.img[2] > 0.95 ? ' wide" style="background:#1b2255' : ''}" href="./app/img/${a.img[0]}" target="_blank" rel="noopener" aria-label="Open the picture: ${a.img[3]}"><img src="./app/img/${a.img[0]}" width="${a.img[1]}" height="${a.img[2]}" alt="${a.img[3]}" loading="lazy"></a>` : pic(a)}
  <div><p class="rank">${a.rank}</p><h3>${a.name} ${a.year}</h3><p>${a.text}</p>${link(...a.link)}</div></li>`
const group = (id, title, text) => { const list = achievements.filter((a) => a.group === id); return list.length ? `<section class="band">${head(title, text)}<ul class="wins">${list.map(item).join('')}</ul></section>` : '' }

export function achievementsPage() {
  const node = el(`<section class="page achievements">
    ${lead('podium', '<h1>Achievements</h1><p>What our members have won, who won at our events, and a link to check each one.</p>')}
    ${group('won', 'Won by our members')}${group('hosted', 'Winners at our events')}${group('ran', 'Our biggest events')}
    ${foot()}<dialog class="big" aria-label="Picture"><img alt=""><button aria-label="Close">Close</button></dialog></section>`)
  const big = node.querySelector('.big'), show = big.querySelector('img') // a picture opens over the page
  node.addEventListener('click', (e) => { const a = e.target.closest('.shot'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); show.src = a.href; show.alt = a.querySelector('img').alt; big.showModal() })
  big.addEventListener('click', () => big.close())
  let figs
  return { node, mount(kept) { figs = draw(node, null, !!kept) }, destroy() { figs.destroy() } }
}
