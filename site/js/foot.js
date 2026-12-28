import { social } from './data.js'
export const foot = () => `<footer class="foot scene" data-art="logo">
  <div><h2>Finance and Economics Club</h2><p>IIT Guwahati</p><a class="btn" href="mailto:finneco_club@iitg.ac.in">Write to us</a></div>
  <ul>${social.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul></footer>`
