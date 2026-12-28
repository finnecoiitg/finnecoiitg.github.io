import { social } from './data.js'
export const foot = () => `<footer class="foot scene" data-art="logo">
  <div><h2>Come and build with us</h2><a class="btn" href="mailto:finneco_club@iitg.ac.in">Write to the club</a></div>
  <div class="foot-line"><p>Finance and Economics Club, IIT Guwahati</p><ul>${social.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul></div></footer>`
