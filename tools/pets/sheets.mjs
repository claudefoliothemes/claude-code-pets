// Every act of several pets, one row a pet: node sheets.mjs <out.html> <size> <pet,pet> [light]
import { writeFileSync } from 'node:fs'
import { W, H, rects } from './lib.mjs'
const [, , out, size, list, light] = process.argv
let html = ''
for (const n of list.split(',')) {
  const p = await import('./' + n + '.mjs')
  for (const [m, l] of Object.entries(p.frames)) for (const f of l) for (const r of f.rows) { if (r.length !== W) console.log(n, m, 'width', r.length); for (const ch of r) if (ch !== '.' && !p.palette[ch]) console.log(n, m, 'no color', ch) }
  html += `<div><b>${p.label}</b><br>${Object.entries(p.frames).map(([m, l]) => `<span title="${m}" style="display:inline-block;margin-right:6px"><small>${m}</small><br>${(size > 90 ? l.filter((_, i) => i < 4 && !(m === 'sit' && i > 1)) : l.slice(0, 2)).map((f) => `<svg viewBox="0 0 ${W} ${H}" width="${size}" height="${size}" shape-rendering="crispEdges">${rects(f.rows).map(([x, y, w, h, c]) => `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="${p.palette[c]}"/>`).join('')}</svg>`).join('')}</span>`).join('')}</div>`
}
writeFileSync(out, `<body style="margin:8px;font:12px sans-serif;background:${light ? '#faf9f5;color:#333' : '#262624;color:#ddd'}">${html}</body>`)
