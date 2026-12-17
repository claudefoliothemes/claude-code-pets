// The feelings of every pet on one sheet: node moodsheet.mjs <out.html>
import { writeFileSync } from 'node:fs'
import { W, H, rects } from './lib.mjs'
const acts = ['sad', 'grumpy', 'shock', 'sleepy', 'cool', 'bored', 'hum', 'curious', 'love', 'happy']
let html = `<tr><td></td>${acts.map((a) => `<td>${a}</td>`).join('')}</tr>`
for (const n of ['cat', 'dachshund', 'capybara', 'penguin', 'axolotl', 'slime', 'crab', 'bunny', 'frog', 'robot']) {
  const p = await import('./' + n + '.mjs')
  for (const [m, l] of Object.entries(p.frames)) for (const f of l) for (const r of f.rows) for (const ch of r) if (ch !== '.' && !p.palette[ch]) console.log(n, m, 'no color', ch)
  html += `<tr><td>${p.label}</td>${acts.map((a) => `<td>${[p.frames[a][0], p.frames[a][1]].map((f) => `<svg viewBox="0 0 ${W} ${H}" width="76" height="76" shape-rendering="crispEdges">${rects(f.rows).map(([x, y, w, h, c]) => `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="${p.palette[c]}"/>`).join('')}</svg>`).join('')}</td>`).join('')}</tr>`
}
writeFileSync(process.argv[2], `<body style="margin:6px;background:#262624;color:#ddd;font:12px sans-serif"><table>${html}</table></body>`)
