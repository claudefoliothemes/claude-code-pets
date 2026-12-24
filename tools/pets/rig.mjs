// The moods every pet has, built from the few poses a pet file draws:
//   front({ eyes, dy, dx, tail, arms, low })  side(step 0-3)  loaf(breath 0-1)  held(i 0-1)
//   quirk()  -> [[canvas, ticks, over?], ...], the move that is this animal's alone
// Each pose is a canvas with no outline. `over` draws on top, with an outline of its own.
import { canvas, put, outline, text } from './lib.mjs'

// Colors every pet's props need. A pet adds its own letters: O and o coat, A paws.
export const PROPS = {
  W: '#ffffff', D: '#22252e', R: '#ff5d73', G: '#aab4c4', g: '#7d889b', L: '#8fe3ff', Y: '#ffd75e', S: '#8ec5ff',
}

export const ART = {
  laptop: ['GGGGGGGGGGGG', 'GGGGGGGGGGGG', 'GGGGGggGGGGG', 'GGGGGggGGGGG', 'GGGGGGGGGGGG', 'gggggggggggg'],
  glass: ['.ggg.', 'gLLLg', 'gLWLg', 'gLLLg', '.ggg.'],
  spark: ['.Y.', 'YWY', '.Y.'], heart: ['R.R', 'RRR', '.R.'], bigHeart: ['RR.RR', 'RWRRR', 'RRRRR', '.RRR.', '..R..'],
  z: ['SSS', '.S.', 'SSS'], zBig: ['SSSS', '..S.', '.S..', 'SSSS'], drop: ['.S.', 'SSS', 'SWS', '.S.'],
}

// Eyes two wide and three tall, at (x, y) and (x2, y). `ink` is their color.
export function eyes(c, kind, x, x2, y, ink = 'K') {
  const I = (rows) => rows.map((r) => r.replaceAll('K', ink))
  const both = (rows) => { put(c, I(rows), x, y); put(c, I(rows), x2, y) }
  if (kind === 'happy') { put(c, I(['.K.', 'K.K']), x - 1, y + 1); put(c, I(['.K.', 'K.K']), x2, y + 1) }
  else if (kind === 'sleep') { put(c, I(['K.K', '.K.']), x - 1, y + 1); put(c, I(['K.K', '.K.']), x2, y + 1) }
  else if (kind === 'oops') { put(c, I(['K..', '.K.', 'K..']), x - 1, y); put(c, I(['..K', '.K.', '..K']), x2, y) }
  else if (kind === 'sad') { put(c, I(['.K', 'KK', 'KW']), x, y); put(c, I(['K.', 'KK', 'KW']), x2, y) }
  else if (kind === 'grumpy') { put(c, I(['K.', 'KK', 'KW']), x, y); put(c, I(['.K', 'KK', 'WK']), x2, y) }
  else both({ half: ['..', 'KK', 'KK'], open: ['KK', 'KW', 'KK'], left: ['KK', 'WK', 'KK'], up: ['WK', 'KK', 'KK'], down: ['..', 'KK', 'KW'], shut: ['..', '..', 'KK'], wide: ['KK', 'WK', 'KK'] }[kind])
}

// A small mouth, four wide: a smile unless the face says otherwise.
export function mouth(c, kind, x, y, ink = 'K') {
  const rows = kind === 'sad' || kind === 'grumpy' ? ['.KK.', 'K..K'] : kind === 'half' ? ['....', '.KK.'] : ['K..K', '.KK.']
  put(c, rows.map((r) => r.replaceAll('K', ink)), x, y)
}

const CLOUD = ['..GGGG..', '.GGGGGGG', 'GGGGGGGG', '.gggggg.']
const NOTE = ['.LL', '.L.', 'LL.', 'LL.']
const WHAT = ['YYY', '..Y', '.YY', '...', '.Y.'], BANG = ['YY', 'YY', 'YY', '..', 'YY']

export function moods(pet) {
  const { front, side, loaf, held, quirk } = pet
  const top = pet.top ?? 9 // where the head begins
  const desk = pet.desk ?? 8 // left edge of the laptop
  const paw = pet.paw ?? ['AA', 'OO']
  const hop = pet.hop ?? [0, 3, 5, 3]
  const [ex, ex2, ey] = pet.eyeAt // left eye, right eye, and their top, sitting
  const raw = {
    sit: [[front({ eyes: 'open' }), 22], [front({ eyes: 'shut' }), 1], [front({ eyes: 'open' }), 10], [front({ eyes: 'open', tail: 1 }), 2], [front({ eyes: 'open' }), 2], [front({ eyes: 'open', tail: 1 }), 2]],
    look: [[front({ eyes: 'left' }), 8], [front({ eyes: 'open' }), 3], [front({ eyes: 'open', tail: 1 }), 8]],
    walk: [0, 1, 2, 3].map((i) => [side(i), 1]),
    sleep: [0, 1].map((i) => [loaf(i), 10, (c) => { put(c, ART.z, pet.zx ?? 17, 13 - i); put(c, ART.zBig, (pet.zx ?? 17) + 4, 6 - i) }]),
    quirk: quirk(),
    think: [0, 1, 2, 3].map((i) => [front({ eyes: 'up', tail: i % 2 }), 4, (c) => { for (let k = 0; k < i; k++) put(c, ['WW', 'WW'], 9 + k * 4, top - 5) }]),
    type: [0, 1, 2, 3].map((i) => [front({ eyes: 'down', dy: i === 3 ? 1 : 0 }), 1, (c) => { put(c, ART.laptop, desk, 21); put(c, paw, desk + 1, i % 2 ? 19 : 20); put(c, paw, desk + 9, i % 2 ? 20 : 19) }]),
    read: [0, 1].map((i) => [front({ eyes: i ? 'left' : 'open', tail: i }), 6, (c) => { const x = i ? 1 : 3; put(c, ART.glass, x, 14); put(c, ['gg.', '.gg'], x + 4, 19); put(c, paw, x + 6, 20) }]),
    happy: [0, 1, 2, 3].map((i) => [front({ eyes: 'happy', dy: -hop[i], up: hop[i], arms: i > 0 }), i ? 1 : 2, (c) => { if (i) { const k = i === 2 ? 2 : 1; put(c, ART.spark, 1, 5 + k); put(c, ART.spark, 24, 3 + k) } }]),
    oops: [0, 1].map((i) => [front({ eyes: 'oops', dx: i, low: true }), 2, (c) => put(c, ART.drop, 23, 8 + i * 2)]),
    love: [0, 1].map((i) => [front({ eyes: 'happy', dy: i, tail: i }), 3, (c) => { put(c, ART.bigHeart, 11, Math.max(0, top - 7 - i)); put(c, ART.heart, 22, Math.max(0, top - 3 - i * 2)) }]),
    held: [0, 1].map((i) => [held(i), 2]),
    // Feelings that last longer than a moment.
    sad: [0, 1].map((i) => [front({ eyes: 'sad', low: true }), 5, (c) => {
      const y = Math.max(0, top - 8)
      put(c, CLOUD, 10, y)
      put(c, ['S'], i ? 11 : 13, y + 5); put(c, ['S'], i ? 17 : 15, y + 5)
      put(c, ['S', 'S'], ex, ey + 3 + i * 2); put(c, ['S', 'S'], ex2 + 1, ey + 3 + i * 2)
    }]),
    grumpy: [0, 1].map((i) => [front({ eyes: 'grumpy', dx: i }), 4, (c) => put(c, i ? ['R.R.', '.R.R', 'R.R.'] : ['.R.R', 'R.R.', '.R.R'], 22, Math.max(0, top - 3))]),
    shock: [[front({ eyes: 'wide', up: 3 }), 2, (c) => put(c, BANG, 13, Math.max(0, top - 9))], [front({ eyes: 'wide' }), 6, (c) => put(c, BANG, 13, Math.max(0, top - 7))]],
    sleepy: [[front({ eyes: 'half' }), 8], [front({ eyes: 'shut', dy: 1 }), 7, (c) => put(c, ART.z, 22, Math.max(0, top - 2))], [front({ eyes: 'half', dy: 1 }), 3]],
    cool: [0, 1].map((i) => [front({ eyes: 'open' }), 6, (c) => {
      const w = ex2 - ex + 4
      put(c, ['D'.repeat(w), 'DWD' + 'D' + '.'.repeat(w - 8) + 'DWDD', '.DD.' + '.'.repeat(w - 8) + '.DD.'], ex - 1, ey)
      put(c, ART.spark, i ? 24 : 1, Math.max(0, top - 2 - i * 2))
    }]),
    bored: [0, 1, 2].map((i) => [front({ eyes: 'half' }), 6, (c) => { if (i) put(c, i > 1 ? ['.W', 'W.'] : ['W'], 22 + i * 2, top + 8 - i * 2) }]),
    hum: [0, 1, 2, 1].map((i, k) => [front({ eyes: 'happy', tail: k % 2 }), 3, (c) => { put(c, NOTE, 1 + (k % 2), Math.max(0, top - 5 - i)); if (i) put(c, NOTE, 23, Math.max(0, top - 8 + i)) }]),
    curious: [0, 1].map((i) => [front({ eyes: 'up', tail: i }), 6, (c) => put(c, WHAT, 22, Math.max(0, top - 6 + i))]),
  }
  // A pet can draw any mood its own way: { mood: [[canvas, ticks, over?], ...] }.
  Object.assign(raw, pet.own?.())
  return Object.fromEntries(Object.entries(raw).map(([mood, list]) => [mood, list.map(([c, ticks, over]) => {
    const done = outline(c)
    if (over) {
      const top = canvas()
      over(top)
      outline(top).forEach((row, y) => row.forEach((ch, x) => { if (ch !== '.') done[y][x] = ch }))
    }
    return { rows: text(done), ticks }
  })]))
}
