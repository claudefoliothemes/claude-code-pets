// Widget, a small teal robot with a screen for a face. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, mouth, PROPS } from './rig.mjs'

export const name = 'widget-robot', label = 'Widget', kind = 'robot'
export const description = 'Widget, a small pixel robot with a screen for a face that lives on top of your Claude Code message box. Widget types while Claude edits, scans things while Claude reads, does a little dance between jobs, and powers down when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'robot', 'buddy', 'companion', 'pixel-art', 'cute', 'developer']
export const palette = { ...PROPS, K: '#1c2f3d', O: '#4fb8b0', o: '#35908c', C: '#f3efe2', c: '#d3ccb8', A: '#f3efe2', D: '#16242f', E: '#8dfcd9', N: '#ff8a5c', n: '#d8673d' }

const HEAD = [
  '..CCCCCCCCCCCC..',
  '.CCCCCCCCCCCCCC.',
  'oCCDDDDDDDDDDCCo',
  'OCDDDDDDDDDDDDCO',
  'OCDDDDDDDDDDDDCO',
  'OCDDDDDDDDDDDDCO',
  'OCDDDDDDDDDDDDCO',
  'oCDDDDDDDDDDDDCo',
  '.CCDDDDDDDDDDCC.',
  '..cccccccccccc..',
]
// Eyes of light on the screen.
function head(c, x, y, kind, { lamp = 0, off = false } = {}) {
  put(c, lamp ? ['NN', 'NN', 'cc'] : ['nn', 'nn', 'cc'], x + 7, y - 3)
  put(c, HEAD, x, y)
  if (off) { put(c, ['EEE'], x + 3, y + 5); put(c, ['EEE'], x + 10, y + 5); return }
  if (['open', 'left', 'up', 'down', 'wide'].includes(kind)) {
    const ex = x + (kind === 'left' ? 3 : 4), ey = y + (kind === 'up' ? 2 : kind === 'down' ? 4 : 3)
    const eye = kind === 'down' ? ['EE', 'EE'] : ['EE', 'EE', 'EE']
    put(c, eye, ex, ey)
    put(c, eye, ex + 6, ey)
  } else eyes(c, kind, x + 4, x + 10, y + 3, 'E')
  if (kind === 'happy') put(c, ['EEEE', '.EE.'], x + 6, y + 6)
  else if (kind === 'oops' || kind === 'wide') put(c, ['EE'], x + 7, y + 7)
  else mouth(c, kind, x + 6, y + 6, 'E')
}
const BODY = ['.OOOOOOOOOO.', 'OOOOCCCCOOOO', 'OOOOCNNCOOOO', '.OOOCCCCOOO.', '..oooooooo..']
const wheel = (c, x, y, turn) => put(c, turn ? ['.gggg.', 'gCggCg', '.gggg.'] : ['.gggg.', 'ggCCgg', '.gggg.'], x, y)
const UP = ['C.C', '.C.', '.o.', '.o.']
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0 }) {
  const c = canvas()
  wheel(c, 11, 24 - up, tail)
  put(c, BODY, 8, 20 - up)
  if (arms) { put(c, UP, 4, 18 - up); put(c, UP, 21, 18 - up) } else { put(c, ['o', 'o', 'C'], 7, 21 - up); put(c, ['o', 'o', 'C'], 20, 21 - up) }
  head(c, 6 + dx, 11 + dy, e, { lamp: tail })
  return c
}
// It rolls, leaning into it.
function side(step) {
  const c = canvas()
  wheel(c, 12, 24, step % 2)
  put(c, BODY, 8, 20)
  put(c, ['..o', '.o.', 'C..'], 5, 21)
  put(c, ['o..', '.o.', '..C'], 20, 21)
  head(c, 4, 11, 'left', { lamp: step > 1 ? 1 : 0 })
  return c
}
function loaf(breath) {
  const c = canvas()
  wheel(c, 11, 24, 0)
  put(c, BODY, 8, 21)
  put(c, ['o', 'o', 'C'], 7, 23)
  put(c, ['o', 'o', 'C'], 20, 23)
  head(c, 6, 14, 'sleep', { lamp: breath, off: true })
  return c
}
function held(i) {
  const c = canvas()
  wheel(c, 11, 22, i)
  put(c, BODY, 8, 18)
  put(c, i ? ['..o', '.o.', 'C..'] : ['.o', '.o', 'C.'], i ? 5 : 6, 19)
  put(c, i ? ['o..', '.o.', '..C'] : ['o.', 'o.', '.C'], 20, 19)
  head(c, 6, 9, 'wide', { lamp: i })
  return c
}
// A dance: one arm up, then the other.
const NOTE = ['.YY', '.Y.', 'YY.', 'YY.']
const quirk = () => [0, 1, 2, 3].map((i) => {
  const c = canvas(), lean = [-1, 0, 1, 0][i]
  wheel(c, 11, 24, i % 2)
  put(c, BODY, 8, 20)
  if (i % 2) { put(c, UP, 4, 18); put(c, ['o..', '.o.', '..C'], 20, 21) } else { put(c, ['..o', '.o.', 'C..'], 5, 21); put(c, UP, 21, 18) }
  head(c, 6 + lean, 11, 'happy', { lamp: i % 2 })
  return [c, 2, (o) => { put(o, NOTE, 1, 5 - (i % 2)); if (i > 1) put(o, NOTE, 24, 3 + (i % 2)) }]
})
export const frames = moods({ eyeAt: [10,16,14], front, side, loaf, held, quirk, top: 8, zx: 19, paw: ['CC', 'oo'] })
