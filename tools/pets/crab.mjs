// Shelby, a golden hermit crab in a lavender spiral shell. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, mouth, PROPS } from './rig.mjs'

export const name = 'shelby-hermit-crab', label = 'Shelby', kind = 'hermit crab'
export const description = 'Shelby, a golden pixel hermit crab in a lavender shell that lives on top of your Claude Code message box. Shelby types with both claws while Claude edits, inspects things while Claude reads, hides in the shell between jobs, and naps when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'crab', 'hermit-crab', 'buddy', 'companion', 'pixel-art', 'cute', 'beach']
export const palette = { ...PROPS, K: '#46284f', O: '#ffc857', o: '#eba23a', C: '#ffe6a8', V: '#c6a8f7', v: '#9d7be0', U: '#e6d9ff', P: '#ff9f8a' }

const SHELL = [
  '......VVVV......',
  '....VVUUVVVV....',
  '...VUUVVVVVVV...',
  '..VUUVVvvvvVVV..',
  '..VUVVvVVVVvVV..',
  '.VVVVvVVvvVvVVV.',
  '.VVVVvVvVVVvVVV.',
  '.VVVVVvvvvvVVVV.',
  'VVVVVVVVVVVVVVVV',
  'vvvvvvvvvvvvvvvv',
]
const CLAW = [['O.O', 'OOO', 'OOO', '.O.'], ['OO.', 'OOO', 'OOO', '.O.']]
function body(c, x, y, e, { claws = 0, legs = 0, stalk = 0, up = false } = {}) {
  put(c, SHELL, x + 3, y)
  for (const [i, lx] of [3, 7, 14, 18].entries()) put(c, (i + legs) % 2 ? ['oo', 'oo', 'o.'] : ['oo', 'oo', '.o'], x + lx, y + 15)
  put(c, ['.OOOOOOOOOOOO.', 'OOOOOOOOOOOOOO', 'OPPOOOOOOOOPPO', 'OOOOOOOOOOOOOO', '.oCCCCCCCCCCo.'], x + 4, y + 11)
  // Eyes on stalks.
  for (const sx of [x + 6, x + 12]) {
    put(c, ['OO', 'OO', 'OO'], sx + 1, y + 9 - stalk)
    put(c, ['CCCC', 'CCCC', 'CCCC', 'CCCC'], sx, y + 6 - stalk)
  }
  eyes(c, e, x + 7, x + 13, y + 6 - stalk)
  if (e === 'happy') put(c, ['KKKK', '.RR.'], x + 9, y + 12)
  else mouth(c, e, x + 9, y + 12)
  const h = up ? 4 : 11, arm = up ? ['OO', 'OO', 'OO', 'OO', 'OO'] : ['OO']
  put(c, arm, x + 1, y + (up ? 8 : 14))
  put(c, arm, x + 19, y + (up ? 8 : 14))
  put(c, CLAW[claws], x, y + h - claws)
  put(c, CLAW[1 - claws], x + 19, y + h - 1 + claws, { flip: true })
}
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0, low = false }) {
  const c = canvas()
  body(c, 3 + dx, 9 - up, e, { claws: tail, up: arms, stalk: low ? -1 : dy > 0 ? -1 : 0 })
  return c
}
const side = (step) => { const c = canvas(); body(c, 3, 9 - (step % 2), 'left', { claws: step % 2, legs: step }); return c }
// Everything pulled in: the shell, and maybe two eyes in the dark of it.
function shell(peek, lift = 0) {
  const c = canvas()
  put(c, SHELL, 6, 13 - lift)
  put(c, ['VVVVVVVVVVVVVVVVVV', 'VVKKKKKKKKKKKKKKVV', 'VVKKKKKKKKKKKKKKVV', 'vVKKKKKKKKKKKKKKVv', '.vvvvvvvvvvvvvvvv.'], 5, 22)
  if (peek === 1) { put(c, ['WW', 'WW'], 10, 23); put(c, ['WW', 'WW'], 16, 23) }
  if (peek === 2) { put(c, ['WW'], 10, 24); put(c, ['WW'], 16, 24) }
  return c
}
const loaf = (breath) => shell(2, breath)
const held = (i) => { const c = canvas(); body(c, 3, 8, 'wide', { claws: i, legs: i, up: i === 1 }); return c }
const quirk = () => [[front({ eyes: 'wide' }), 2], [shell(0), 5], [shell(1), 3], [shell(0), 2], [shell(1), 8], [shell(2), 1], [shell(1), 5], [front({ eyes: 'happy', tail: 1 }), 5], [front({ eyes: 'happy' }), 4]]
export const frames = moods({ eyeAt: [10,16,15], front, side, loaf, held, quirk, top: 9, zx: 18, paw: ['OO', 'OO'], hop: [0, 2, 3, 2] })
