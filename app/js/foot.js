import { social } from './data.js'
import { markSVG } from './logo.js'
const pages = ['About', 'Team', 'Events', 'Courses', 'Projects', 'Achievements']
// Bars that rise like a price. They light up under the cursor.
const rise = [12, 8, 14, 8, 9, 8, 18, 21, 32, 30, 35, 35, 31, 34, 27, 26, 33, 35, 34, 51, 54, 51, 54, 52, 51, 51, 67, 69, 72, 78, 94, 94, 92, 100, 92, 91, 97, 100, 95, 80, 86, 85, 84, 89]
export const foot = () => `<footer class="foot">
  <div class="foot-call"><div class="foot-bars" aria-hidden="true">${rise.map((h, i) => `<i style="--h:${h}%;--i:${i}"></i>`).join('')}</div><div class="foot-words"><h2>Sponsor an event.<br>Build with us.</h2><p>We run national competitions and free courses with our sponsors. Write to us about an event, a problem statement or joining in.</p><a class="btn" href="mailto:finneco_club@iitg.ac.in">finneco_club@iitg.ac.in</a></div></div>
  <div class="foot-end"><div class="foot-name">${markSVG}<p>Finance and Economics Club<br>Indian Institute of Technology Guwahati</p></div>
    <nav aria-label="Pages"><b>Explore</b><ul>${pages.map((p) => `<li><a href="#${p.toLowerCase()}">${p}</a></li>`).join('')}</ul></nav>
    <div><b>Elsewhere</b><ul>${social.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul></div></div></footer>`
