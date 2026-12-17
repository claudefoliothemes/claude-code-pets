// Clover, a lilac-gray bunny with one floppy ear. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, mouth, PROPS } from './rig.mjs'

export const name = 'clover-bunny', label = 'Clover', kind = 'bunny'
export const description = 'Clover, a soft pixel bunny with one floppy ear that lives on top of your Claude Code message box. Clover types while Claude edits, looks closely while Claude reads, munches a carrot between jobs, and naps when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'bunny', 'rabbit', 'buddy', 'companion', 'pixel-art', 'cute', 'cozy']
export const palette = { ...PROPS, K: '#3f3550', O: '#cfc6dd', o: '#a99dc0', C: '#fbf8ff', A: '#fbf8ff', P: '#ffa3b8', N: '#ff9440', n: '#e0742a', E: '#6cc35c' }

const FACE = [
  '...OOOOOOOO...',
  '.OOOOOOOOOOOO.',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OPPOCCPPCCOPPO',
  'OOOCCCCCCCCOOO',
  '.OOCCCCCCCCOO.',
  '...OOOOOOOO...',
]
const EAR = ['.OO.', 'OOOO', 'OPPO', 'OPPO', 'OPPO', 'OPPO', 'OPPO', 'OOOO']
const FLOP = ['OOOO...', 'OPPOOO.', 'OPPPPOO', 'OOOPPPO', '..OOPPO', '...OOO.']
function head(c, x, y, kind, ears = 0) {
  put(c, EAR, x + 2, y - 7 + ears)
  put(c, FLOP, x + 8, y - 4 + ears)
  put(c, FACE, x, y)
  eyes(c, kind, x + 3, x + 9, y + 4)
  if (kind === 'happy') put(c, ['KKKK', '.CC.'], x + 5, y + 7)
  else mouth(c, kind, x + 5, y + 7)
}
const SIT = ['..OOOOOOOO..', '.OOCCCCCCOO.', 'OOOCCCCCCOOO', 'OOOCCCCCCOOO', 'OOOOCCCCOOOO', 'CCCCOOOOCCCC']
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0, low = false }) {
  const c = canvas()
  put(c, ['.CC', 'CCC', 'CC.'], 19, 22 - up)
  put(c, SIT, 8, 21 - up)
  if (arms) { put(c, ['CC', 'OO', 'OO'], 5, 19 - up); put(c, ['CC', 'OO', 'OO'], 21, 19 - up) }
  head(c, 7 + dx, 12 + dy, e, low ? 2 : tail)
  return c
}
// It hops along, the ears a beat behind.
function side(step) {
  const c = canvas(), up = [0, 2, 4, 2][step]
  put(c, ['.CC', 'CCC', 'CCC'], 23, 19 - up)
  if (up) {
    put(c, ['OOO.', '.OOO', '..CC'], 20, 23 - up)
    put(c, ['.OO', 'OO.', 'C..'], 10, 23 - up)
  } else {
    put(c, ['OOO', 'CCC'], 10, 25)
    put(c, ['OOOOO', 'CCCCC'], 18, 25)
  }
  put(c, ['...OOOOOO..', '.OOOOOOOOO.', 'OOOOOOOOOOO', 'OOOOOOooOOO', 'OOOOOoOOOOO', 'OOOOOoOOOO.', '.CCCCoOOO..'], 13, 18 - up)
  head(c, 2, 13 - up, 'open', up === 4 ? 1 : 0)
  return c
}
function loaf(breath) {
  const c = canvas()
  put(c, ['CC.', 'CCC', 'CC.'], 24, 22)
  put(c, ['...OOOOOOO..', '.OOOOOOOOOO.', ...(breath ? ['OOOOOOOOOOOO'] : []), 'OOOOOOOOOOOO', 'OOOOOOOOOOOO', 'OOOOOOOOOOOO', 'OOOOOOOOOOOO'], 13, breath ? 20 : 21)
  head(c, 2, 17, 'sleep', 2)
  return c
}
function held(i) {
  const c = canvas()
  put(c, ['OOOOOOOOOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOOCCCCOOO'], 9, 18)
  put(c, ['OO', 'OO', 'CC'], i ? 9 : 10, 22)
  put(c, ['OO', 'OO', 'CC'], i ? 17 : 16, 22)
  head(c, 7, 9, 'wide', i)
  return c
}
// A carrot that gets shorter bite by bite.
const CARROT = ['.......E.E', '.nNNNNNEE.', 'NNNNNNNNEE', '.nNNNNNEE.']
const quirk = () => [0, 1, 2, 3, 4, 5].map((k) => [front({ eyes: k > 3 ? 'happy' : k % 2 ? 'shut' : 'open', dy: k < 4 ? k % 2 : 0 }), 3, (c) => {
  const bite = 2 * Math.floor(k / 2)
  put(c, CARROT.map((r) => '.'.repeat(bite) + r.slice(bite)), 9, 21)
}])
export const frames = moods({ eyeAt: [10,16,16], front, side, loaf, held, quirk, top: 6, zx: 18 })
