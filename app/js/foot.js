import { social } from './data.js'
import { markSVG } from './logo.js'
const pages = ['About', 'Team', 'Events', 'Courses', 'Projects', 'Achievements']
export const foot = () => `<footer class="foot">
  <div class="foot-call"><div><h2>Sponsor an event.<br>Build with us.</h2><p>We run national competitions and free courses with our sponsors. Write to us about an event, a problem statement or joining in.</p></div><a class="btn dark" href="mailto:finneco_club@iitg.ac.in">finneco_club@iitg.ac.in</a></div>
  <div class="foot-end"><div class="foot-name">${markSVG}<p>Finance and Economics Club<br>Indian Institute of Technology Guwahati</p></div>
    <nav aria-label="Pages"><b>Explore</b><ul>${pages.map((p) => `<li><a href="#${p.toLowerCase()}">${p}</a></li>`).join('')}</ul></nav>
    <div><b>Elsewhere</b><ul>${social.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul></div></div></footer>`
