// Pebble, a small penguin in a red scarf. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, PROPS } from './rig.mjs'

export const name = 'pebble-penguin', label = 'Pebble', kind = 'penguin'
export const description = 'Pebble, a small pixel penguin in a red scarf that lives on top of your Claude Code message box. Pebble types while Claude edits, peers through a magnifying glass while Claude reads, belly-slides between jobs, and naps when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'penguin', 'buddy', 'companion', 'pixel-art', 'cute', 'winter']
export const palette = { ...PROPS, K: '#1d2638', O: '#4f6d94', o: '#3b5377', C: '#f8fbff', c: '#dbe7f3', A: '#4f6d94', N: '#ffab3d', n: '#e88a26', P: '#ffb3b8', X: '#f2555f', x: '#c93d4b' }

const TOP = [
  '.....OOOO.....',
  '...OOOOOOOO...',
  '..OOOOOOOOOO..',
  '.OOOOOOOOOOOO.',
  '.OOCCCOOCCCOO.',
  '.OCCCCCCCCCCO.',
  '.OCCCCCCCCCCO.',
  '.OCCCCCCCCCCO.',
  '.OPPCCNNCCPPO.',
  '.OOCCCnnCCCOO.',
]
const BELLY = ['.XXXXXXXXXXXX.', '.OOXXXXXXXXOO.', 'OOOCCCCCCCCOOO', 'OOCCCCCCCCCCOO', 'OOCCCCCCCCCCOO', '.OCCCCCCCCCCO.', '..OcCCCCCCcO..']
const FOOT = ['NNNN']
function bird(c, x, y, e, { flap = 0, feet = [0, 0], dy = 0 } = {}) {
  put(c, FOOT, x + 2, y + 17 - feet[0]); put(c, FOOT, x + 8, y + 17 - feet[1])
  put(c, BELLY, x, y + 10)
  if (flap === 1) { put(c, ['OO.', 'OOO', '.OO'], x - 2, y + 10); put(c, ['.OO', 'OOO', 'OO.'], x + 13, y + 10) }
  if (flap === 2) { put(c, ['.O', 'OO', 'OO', 'OO'], x - 2, y + 11); put(c, ['O.', 'OO', 'OO', 'OO'], x + 14, y + 11) }
  put(c, TOP, x, y + dy)
  eyes(c, e, x + 3, x + 9, y + 5 + dy)
  put(c, ['XX', 'xX', 'Xx'], x + 10, y + 12)
}
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0 }) {
  const c = canvas()
  bird(c, 7, 9 - up, e, { flap: arms ? 1 : tail ? 2 : 0, dy: up ? 0 : dy })
  if (dx) return Object.assign(canvas(), c.map((r) => ['.', ...r.slice(0, -1)]))
  return c
}
// A waddle: it leans from foot to foot.
function side(step) {
  const c = canvas(), lean = [-1, 0, 1, 0][step]
  bird(c, 6 + lean, 9, 'left', { flap: step % 2 ? 2 : 0, feet: [step === 0 ? 1 : 0, step === 2 ? 1 : 0] })
  return c
}
function flat(c, x, y, e, stretch = 0) {
  put(c, ['NN', 'NN'], x + 22, y + 5); put(c, ['NN'], x + 23, y + 8)
  put(c, ['....OOOOOOOOOO......', '..OOOOOOOOOOOOOOO...', '.OOOOOOOOOOOOOOOOOO.', 'OOOOOOOOOOOOOOOOOOOO', 'CCCCCCCCCCCCCCCCCCOO', 'CCCCCCCCCCCCCCCCCCC.', '.CCCCCCCCCCCCCCCCC..'], x + 3, y + 3)
  put(c, ['X', 'X', 'X', 'X', 'x', 'X'], x + 12, y + 3)
  put(c, ['..OOOOOOOO..', '.OOOOOOOOOO.', 'OOCCCOOCCCOO', 'OCCCCCCCCCCO', 'OCCCCCCCCCCO', 'OCCCCCCCCCCO', 'OPPCCNNCCPPO', '.CCCCnnCCCC.', '..CCCCCCCC..'], x, y)
  eyes(c, e, x + 2, x + 8, y + 3)
  put(c, stretch ? ['OOO', '.OOO'] : ['OOO', 'OO.'], x + 14, y + 5)
}
const loaf = (breath) => { const c = canvas(); flat(c, 1, 17, 'sleep'); if (breath) put(c, ['OOOOOOOO'], 8, 19); return c }
function held(i) {
  const c = canvas()
  bird(c, 7, 7, 'wide', { flap: i ? 1 : 2, feet: [0, 0] })
  return c
}
// Down on the belly and away.
const quirk = () => {
  const slide = (x) => { const c = canvas(); flat(c, x, 17, 'happy', 1); return c }
  return [[front({ eyes: 'happy', tail: 1 }), 3], [slide(2), 2, (o) => put(o, ['SS', '.S'], 25, 25)], [slide(1), 3, (o) => put(o, ['S.S'], 25, 24)], [slide(0), 3, (o) => put(o, ['.S', 'SS'], 26, 25)], [slide(1), 3], [front({ eyes: 'shut' }), 2]]
}
export const frames = moods({ eyeAt: [10,16,14], front, side, loaf, held, quirk, top: 9, paw: ['OO', 'OO'] })
