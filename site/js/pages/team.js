// One screen, four verticals. Picking one redraws the picture and recolours the page.
import gsap from '../../vendor/gsap/index.js'
import { verticals, events, courses, status } from '../data.js'
import { grid } from '../grid.js'
import { foot } from '../foot.js'
import { el, reduced } from '../util.js'

function runs(id) { // what this vertical puts on, straight from the events and courses lists
  const names = new Map()
  events.filter((e) => e.v.includes(id)).forEach((e) => { if (!names.has(e.name) || (status(e).state === 'closed' && !names.get(e.name).done)) names.set(e.name, { href: '#events-' + e.id, done: status(e).state === 'closed' }) })
  courses.filter((c) => c.v.includes(id)).forEach((c) => names.set(c.name, { href: '#courses' }))
  return [...names].map(([n, q]) => `<a href="${q.href}">${n}</a>`).join('')
}

export function team(ctx, id) {
  let at = Math.max(0, verticals.findIndex((v) => v.id === id)), art
  const node = el(`<section class="page team-page"><div class="four"><canvas aria-hidden="true"></canvas><h1 class="sr">Team</h1>
    <ul>${verticals.map((v) => `<li><h2><button aria-expanded="false" aria-controls="v-${v.id}">${v.name}</button></h2>
      <div class="four-body" id="v-${v.id}"><p>${v.line}</p><p class="runs">${runs(v.id)}</p>${v.people.length ? `<ul class="people">${v.people.map(([n, r]) => `<li><b>${n}</b>${r}</li>`).join('')}</ul>` : ''}</div></li>`).join('')}</ul></div>${foot()}</section>`)
  const four = node.querySelector('.four'), cv = node.querySelector('canvas'), items = [...node.querySelectorAll('.four > ul > li')]
  const area = () => { const w = cv.clientWidth, h = cv.clientHeight; return w > 760 ? [w * 0.5, 92, w * 0.5, h - 92 - 60] : [0, 76, w, 250] }
  function dress(quick) {
    const v = verticals[at]
    four.dataset.on = v.on
    gsap.to(four, { color: v.on, duration: quick || reduced ? 0 : 0.4 })
    items.forEach((li, i) => {
      const on = i === at, body = li.querySelector('.four-body')
      li.classList.toggle('on', on); li.querySelector('button').setAttribute('aria-expanded', on); body.inert = !on
      gsap.to(body, { height: on ? 'auto' : 0, opacity: on ? 1 : 0, duration: quick || reduced ? 0 : 0.65, ease: 'expo.out', overwrite: true })
    })
    ctx.dress()
  }
  function select(next) {
    const i = typeof next === 'string' ? verticals.findIndex((v) => v.id === next) : next
    if (i < 0 || i === at) return
    at = i; art.show(verticals[at]); dress()
  }
  items.forEach((li, i) => li.querySelector('button').addEventListener('click', () => select(i)))
  const keys = (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d && four.contains(document.activeElement)) { e.preventDefault(); const n = (at + d + 4) % 4; select(n); items[n].querySelector('button').focus() } }
  return {
    node, get bg() { return verticals[at].bg }, select,
    mount() { art = grid(cv, verticals[at], { area }); dress(true); addEventListener('keydown', keys) },
    enter() { if (!reduced) gsap.from(items, { x: -90, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.07, delay: 0.5, clearProps: 'transform,opacity' }) },
    destroy() { removeEventListener('keydown', keys); art.destroy() },
  }
}
