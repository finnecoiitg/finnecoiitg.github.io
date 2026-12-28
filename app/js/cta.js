// The button and countdown for one event or course. They change by themselves when a date passes.
import { status } from './data.js'
import { countdown, el } from './util.js'

export function cta(e) {
  const node = el(`<div class="cta"><p class="cta-count"><span class="cta-label"></span> <span class="cta-time"></span></p><a class="btn" target="_blank" rel="noopener"></a></div>`)
  const label = node.querySelector('.cta-label'), time = node.querySelector('.cta-time'), btn = node.querySelector('.btn')
  let was, timer
  const tick = () => {
    const s = status(e), key = s.state + s.label
    if (key !== was) {
      was = key
      node.dataset.state = s.state
      label.textContent = s.label; btn.innerHTML = s.button.replace(/^(Open|View|Register)( .+)$/, '$1<i>$2</i>')
      if (e.url && s.state !== 'soon') { btn.href = e.url; btn.removeAttribute('aria-disabled') } else { btn.removeAttribute('href'); btn.setAttribute('aria-disabled', 'true') }
      btn.hidden = s.state === 'closed' && !e.url
    }
    time.hidden = !s.until
    if (s.until) { const t = countdown(s.until - Date.now()); if (time.textContent !== t) time.textContent = t }
  }
  return { node, start() { tick(); timer = setInterval(tick, 250) }, stop() { clearInterval(timer) } }
}
