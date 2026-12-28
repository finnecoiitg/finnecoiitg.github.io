import { social } from './data.js'
import { markSVG } from './logo.js'
export const foot = () => `<footer class="foot" data-on="#ffffff">
  <div class="foot-mark">${markSVG}</div>
  <ul>${social.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul>
  <p>Finance and Economics Club<br>IIT Guwahati<br><a href="mailto:finneco_club@iitg.ac.in">finneco_club@iitg.ac.in</a></p></footer>`
