// Moving previews of the pets from their real behavior code.
//   node tools/pets/preview.mjs [--only <name>]
// Writes previews/pets/<name>.mp4, .gif and .jpg (960 by 600). The chat in them is invented.
// Needs Chrome and ffmpeg (FFMPEG).
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const FFMPEG = process.env.FFMPEG ?? 'ffmpeg'
const OUT = join(here, '../../previews/pets')
mkdirSync(OUT, { recursive: true })
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null

// Half of them in a light app, to show they read in both. [name, is light, what was asked, read, edited, answer]
const PETS = [
  ['mochi-cat', false, 'Add a dark mode switch', 'settings.tsx', 'settings.tsx, +42 lines', 'Done. The switch is on the settings page.'],
  ['pretzel-dachshund', true, 'Fix the date on the invoice', 'invoice.ts', 'invoice.ts, +6 lines', 'Fixed. It now uses the local date.'],
  ['yuzu-capybara', false, 'Tidy up the checkout page', 'checkout.tsx', 'checkout.tsx, -31 lines', 'Tidied. It does the same with less code.'],
  ['pebble-penguin', true, 'Make the photo page faster', 'gallery.tsx', 'gallery.tsx, +18 lines', 'Done. Photos now load as you scroll.'],
  ['bubbles-axolotl', false, 'Write tests for the cart', 'cart.ts', 'cart.test.ts, +64 lines', 'Nine tests written, and all nine pass.'],
  ['gumdrop-slime', true, 'Rename the project to Plum', 'package.json', '7 files, +7 lines', 'Renamed in all seven files.'],
  ['shelby-hermit-crab', false, 'Why does the login fail?', 'login.ts', 'login.ts, +3 lines', 'Found it: the cookie expired too early.'],
  ['clover-bunny', true, 'Add a search box to the menu', 'menu.tsx', 'menu.tsx, +27 lines', 'Added. Press / to jump to it.'],
  ['lily-frog', false, 'Explain this function to me', 'parse.ts', 'notes.md, +12 lines', 'I wrote a short explanation in the notes.'],
  ['widget-robot', true, 'Set up a nightly backup', 'deploy.yml', 'backup.yml, +22 lines', 'Set. It runs every night at 2.'],
  ['biscuit-corgi', false, 'Sort the orders by date', 'orders.ts', 'orders.ts, +9 lines', 'Sorted, newest first.'],
  ['honey-dachshund', true, 'Add a note to the readme', 'README.md', 'README.md, +5 lines', 'Added, under Getting started.'],
  ['hazel-chipmunk', false, 'Clean up the old log files', 'cleanup.ts', 'cleanup.ts, +14 lines', 'Done. Logs older than a month are gone.'],
  ['waffles-golden-retriever', true, 'Add a sign-up form', 'signup.tsx', 'signup.tsx, +36 lines', 'Added. It checks the email as you type.'],
  ['puddles-rubber-duck', false, 'Why is the total wrong?', 'cart.ts', 'cart.ts, +2 lines', 'Found it: the tax was added twice.'],
  ['sesame-black-cat', true, 'Find what broke the build', 'build.log', 'config.ts, +1 line', 'Fixed. A comma was missing in the config.'],
]
const VW = 960, VH = 600, PX = 6, FPS = 8, SECONDS = 25
// The feeling each one shows near the end, and the occasion its line is for.
const MOOD = { 'mochi-cat': ['grumpy', 'poke'], 'pretzel-dachshund': ['hum', 'idle'], 'yuzu-capybara': ['sleepy', 'sleepy'], 'pebble-penguin': ['curious', 'idle'], 'bubbles-axolotl': ['hum', 'idle'], 'gumdrop-slime': ['cool', 'big'], 'shelby-hermit-crab': ['shock', 'oops'], 'clover-bunny': ['bored', 'bored'], 'lily-frog': ['curious', 'idle'], 'widget-robot': ['cool', 'big'], 'biscuit-corgi': ['hum', 'idle'], 'honey-dachshund': ['curious', 'idle'], 'hazel-chipmunk': ['hum', 'idle'], 'waffles-golden-retriever': ['curious', 'bored'], 'puddles-rubber-duck': ['curious', 'idle'], 'sesame-black-cat': ['cool', 'big'] }
const LEFT = 60, RIGHT = 900, GROUND = 446, ROOM = (RIGHT - LEFT) / PX

for (const [name, light, asked, read, edited, answer] of PETS) {
  if (only && only !== name) continue
  const work = mkdtempSync(join(tmpdir(), 'pet-'))
  // Node runs the TypeScript as it is, once the .js names in its imports point at the .ts files.
  for (const f of ['life', 'sprites', 'lines', 'bubble']) writeFileSync(join(work, f + '.ts'), readFileSync(join(here, '../..', name, 'hooks', f + '.ts'), 'utf8').replaceAll("'./sprites.js'", "'./sprites.ts'").replaceAll("'./lines.js'", "'./lines.ts'"))
  const { born, step, point } = await import(pathToFileURL(join(work, 'life.ts')))
  const { LINES } = await import(pathToFileURL(join(work, 'lines.ts')))
  const { place } = await import(pathToFileURL(join(work, 'bubble.ts')))
  const { FRAMES, COLORS, W, H } = await import(pathToFileURL(join(work, 'sprites.ts')))
  const C = light
    ? { bg: '#faf9f5', text: '#2b2a27', dim: '#6f6c63', box: '#ffffff', line: '#dcd8cc', bubble: '#eceae1' }
    : { bg: '#262624', text: '#ecebe6', dim: '#a5a299', box: '#30302e', line: '#4a4944', bubble: '#191917' }

  const pet = born(0, 77)
  Object.assign(pet, { x: 62, act: 'walk', goal: 104, isFacingRight: true, isNew: false })
  const say = (cue, at = 0) => { const text = LINES[cue][at]; pet.say = { text, left: 24 + text.length } }
  const world = { mood: 'idle', burst: null, burstId: 0, room: ROOM, busy: [], calm: false, isQuiet: true, hour: 14, count: 3 }
  const view = { typed: '', sent: false, lines: 0, hand: null }
  const quirk = FRAMES.quirk.reduce((n, f) => n + f.ticks, 0)
  const act = (name, ticks) => Object.assign(pet, { act: name, frame: 0, frameLeft: FRAMES[name][0].ticks, actLeft: ticks, goal: null })
  const SCRIPT = [
    [0.4, () => say('hello')],
    [3.8, () => act('quirk', Math.max(quirk, 26))],
    [7.2, () => { view.typed = asked }],
    [8.2, () => { view.typed = ''; view.sent = true; world.mood = 'think' }],
    [9.4, () => { world.mood = 'read'; view.lines = 1 }],
    [11.2, () => { world.mood = 'type'; view.lines = 2 }],
    [13.4, () => { world.mood = 'idle'; world.burst = 'happy'; world.burstId++; view.lines = 3 }],
    [13.6, () => say('done')],
    [17.2, () => { const at = [pet.x + 14, 9]; point(pet, 'down', ...at); point(pet, 'up', ...at) }],
    [17.4, () => say('love')],
    [20.2, () => { act(MOOD[name][0], 24); say(MOOD[name][1]) }],
    [23.2, () => { world.burst = 'sleep'; world.burstId++ }],
  ]
  const animal = () => FRAMES[pet.act][pet.frame].rects.map(([x, y, w, h, c]) => `<rect x="${LEFT + (Math.round(pet.x) + (pet.isFacingRight ? W - x - w : x)) * PX}" y="${GROUND + (y - H - pet.lift) * PX}" width="${w * PX}" height="${h * PX}" fill="${COLORS[c]}"/>`).join('')
  // The bubble in its cells: one pixel of the pet is 0.36 of a cell across and 0.16 down.
  const CX = PX / 0.36, CY = PX / 0.16, ROWS = 6.4
  const bubble = () => {
    if (!pet.say) return ''
    const b = place(pet.say.text, { left: ((Math.round(pet.x) + 3) * PX) / CX, right: ((Math.round(pet.x) + 25) * PX) / CX, head: ROWS - ((pet.lift + 12) * PX) / CY }, { columns: (RIGHT - LEFT) / CX, rows: ROWS }, [])
    if (!b) return ''
    const x = LEFT + b.left * CX, y = GROUND - (ROWS - b.top) * CY, w = b.width * CX, h = b.height * CY, mid = y + h / 2
    const slab = (g, c) => `<rect x="${x - g * PX + PX}" y="${y - g * PX}" width="${w + 2 * g * PX - 2 * PX}" height="${h + 2 * g * PX}" fill="${c}"/><rect x="${x - g * PX}" y="${y - g * PX + PX}" width="${w + 2 * g * PX}" height="${h + 2 * g * PX - 2 * PX}" fill="${c}"/>`
    const edge = b.isRight ? x - 2 * PX : x + w + PX, tip = b.isRight ? edge - PX : edge + PX
    return `<g shape-rendering="crispEdges">${slab(2, '#33302b')}<rect x="${edge}" y="${mid - 1.5 * PX}" width="${PX}" height="${3 * PX}" fill="#33302b"/><rect x="${tip}" y="${mid - 0.5 * PX}" width="${PX}" height="${PX}" fill="#33302b"/>${slab(1, '#fffaf0')}<rect x="${edge}" y="${mid - 0.5 * PX}" width="${PX}" height="${PX}" fill="#fffaf0"/></g>${b.lines.map((l, i) => `<text x="${x + CX}" y="${y + i * CY + 27}" font-family="Consolas,monospace" font-size="30" textLength="${l.length * CX}" fill="#33302b">${l}</text>`).join('')}`
  }
  const wide = 40 + asked.length * 11.6
  const lines = [['Read ' + read, C.dim], ['Edited ' + edited, C.dim], [answer, C.text]]
  const draw = () => `<svg xmlns="http://www.w3.org/2000/svg" width="${VW}" height="${VH}" font-family="Segoe UI,sans-serif" font-size="23"><rect width="${VW}" height="${VH}" fill="${C.bg}"/>
${view.sent ? `<rect x="${RIGHT - wide}" y="34" width="${wide}" height="54" rx="10" fill="${C.bubble}"/><text x="${RIGHT - wide / 2}" y="69" text-anchor="middle" fill="${C.text}">${asked}</text>` : ''}
${lines.slice(0, view.lines).map(([l, color], i) => `<text x="${LEFT + 6}" y="${138 + i * 46}" fill="${color}">${l}</text>`).join('')}
<rect x="${LEFT}" y="${GROUND}" width="${RIGHT - LEFT}" height="112" rx="16" fill="${C.box}" stroke="${C.line}" stroke-width="1.5"/><text x="${LEFT + 28}" y="${GROUND + 46}" fill="${view.typed ? C.text : C.dim}">${view.typed || 'Message Claude'}</text>
<g shape-rendering="crispEdges">${animal()}</g>${bubble()}
${view.hand ? `<path transform="translate(${view.hand.x} ${view.hand.y}) scale(1.6)" d="M0 0l0 22l5-5l4 9l4-2l-4-8l7 0z" fill="#fff" stroke="#222" stroke-width="1.4"/>` : ''}</svg>`

  const frames = []
  let next = 0
  for (let t = 0; t < SECONDS * FPS; t++) {
    const s = t / FPS
    while (next < SCRIPT.length && SCRIPT[next][0] <= s) SCRIPT[next++][1]()
    // The hand comes to the pet and leaves.
    if (s > 16 && s < 19) {
      const k = Math.min(1, s - 16), o = Math.max(0, s - 18.2)
      view.hand = { x: LEFT + (pet.x + 15) * PX + (1 - k) * 170 + o * 260, y: GROUND - 60 - (1 - k) * 190 - o * 180 }
    } else view.hand = null
    step(pet, world)
    frames.push(draw())
  }

  // Chrome draws the frames a tall strip at a time.
  const chunk = 12
  for (let i = 0; i < frames.length; i += chunk) {
    const part = frames.slice(i, i + chunk), html = join(work, `p${i}.html`), png = join(work, `p${i}.png`)
    writeFileSync(html, `<body style="margin:0;background:${C.bg}">${part.map((f) => `<div style="height:${VH}px">${f}</div>`).join('')}</body>`)
    spawnSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(work, 'chrome')}`, `--window-size=${VW},${VH * chunk}`, `--screenshot=${png}`, pathToFileURL(html).href], { timeout: 60000 })
    if (!existsSync(png)) throw new Error('Chrome wrote no picture for ' + name)
    const cut = spawnSync(FFMPEG, ['-y', '-v', 'error', '-loop', '1', '-i', png, '-vf', `crop=${VW}:${VH}:0:n*${VH}`, '-frames:v', String(part.length), '-start_number', String(i), join(work, 'f%04d.png')], { encoding: 'utf8' })
    if (cut.status) throw new Error(cut.stderr)
  }
  const run = (...a) => { const r = spawnSync(FFMPEG, ['-y', '-v', 'error', ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr) }
  const input = ['-framerate', String(FPS), '-i', join(work, 'f%04d.png'), '-frames:v', String(frames.length)]
  run(...input, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', join(OUT, name + '.mp4'))
  run(...input, '-vf', 'scale=640:-1,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=none', join(OUT, name + '.gif'))
  const at = (s) => join(work, `f${String(Math.round(s * FPS)).padStart(4, '0')}.png`)
  run('-i', at(1.8), '-q:v', '3', join(OUT, name + '.jpg'))
  mkdirSync(join(OUT, 'check'), { recursive: true })
  for (const s of [1.8, 5, 15, 18.2, 21]) cpSync(at(s), join(OUT, 'check', `${name}-${s}.png`))
  rmSync(work, { recursive: true, force: true, maxRetries: 5 })
  console.log(name)
}
