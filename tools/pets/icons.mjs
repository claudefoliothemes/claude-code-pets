// node tools/pets/icons.mjs: a 512 px icon of every pet, sitting, into previews/pets/icons.
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { W, H, rects } from './lib.mjs'
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, '../../previews/pets/icons'), work = mkdtempSync(join(tmpdir(), 'icons-'))
mkdirSync(out, { recursive: true })
for (const file of ['cat', 'dachshund', 'capybara', 'penguin', 'axolotl', 'slime', 'crab', 'bunny', 'frog', 'robot', 'corgi', 'cream-dachshund', 'chipmunk', 'golden-retriever', 'rubber-duck', 'black-cat']) {
  const pet = await import('./' + file + '.mjs')
  const rows = pet.frames.sit[0].rows, ys = rows.flatMap((r, y) => (/[^.]/.test(r) ? [y] : [])), mid = (ys[0] + ys.at(-1) + 1) / 2, side = 28
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${mid - side / 2} ${side} ${side}" width="512" height="512" shape-rendering="crispEdges"><rect x="-1" y="-20" width="60" height="80" fill="#f4efe4"/>${rects(rows).map(([x, y, w, h, c]) => `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="${pet.palette[c]}"/>`).join('')}</svg>`
  const html = join(work, file + '.html')
  writeFileSync(html, `<body style="margin:0">${svg}</body>`)
  spawnSync(process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(work, 'c')}`, '--window-size=512,512', `--screenshot=${join(out, pet.name + '.png')}`, pathToFileURL(html).href], { timeout: 60000 })
}
console.log('icons written')
