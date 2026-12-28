// The day tracker of a course that opens one day at a time.
import { status } from './data.js'
export const days = (c) => { const d = status(c).day; return `<ol class="days" aria-label="Day ${d} of ${c.daily.days}">${Array.from({ length: c.daily.days }, (_, i) => `<li class="${i < d ? 'done' : ''}${i === d - 1 ? ' today' : ''}">${i + 1}</li>`).join('')}</ol>` }
