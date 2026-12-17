// Bubbles, a pink axolotl. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, PROPS } from './rig.mjs'

export const name = 'bubbles-axolotl', label = 'Bubbles', kind = 'axolotl'
export const description = 'Bubbles, a smiling pink pixel axolotl that lives on top of your Claude Code message box. Bubbles types while Claude edits, studies things through a magnifying glass while Claude reads, blows bubbles between jobs, and naps when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'axolotl', 'buddy', 'companion', 'pixel-art', 'cute', 'pink']
export const palette = { ...PROPS, K: '#5a2440', O: '#ffb3cb', o: '#f78fb2', C: '#ffe1ea', A: '#ffd0de', N: '#e0568b', n: '#b93a70', P: '#ff7fa6', U: '#bfeaff' }

const HEAD = [
  '...OOOOOOOOOO...',
  '.OOOOOOOOOOOOOO.',
  'OOOOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOO',
  'OPPOOOOOOOOOOPPO',
  'OPPOOOOOOOOOOPPO',
  '.OOOOOOOOOOOOOO.',
  '..OOCCCCCCCCOO..',
]
const GILLS = ['n..n..', 'Nn.N..', '.NnNN.', '..NNNN', 'nNNNNN', '.nNNNN', '...nNN', '.nnNN.']
function head(c, x, y, kind, sway = 0) {
  put(c, GILLS, x - 5, y - 1 + sway)
  put(c, GILLS, x + 15, y - 1, { flip: true })
  put(c, HEAD, x, y)
  eyes(c, kind, x + 3, x + 11, y + 4)
  if (kind === 'happy') put(c, ['K....K', 'KKKKKK', '.KPPK.'], x + 5, y + 6)
  else if (kind === 'wide' || kind === 'oops') put(c, ['KK', 'KK'], x + 7, y + 7)
  else if (kind === 'sad' || kind === 'grumpy') put(c, ['.KKKK.', 'K....K'], x + 5, y + 7)
  else put(c, ['K....K', '.KKKK.'], x + 5, y + 7)
}
const SIT = ['..OOOOOOOO..', '.OOCCCCCCOO.', 'OOOCCCCCCOOO', 'OOOCCCCCCOOO', '.OOCCCCCCOO.', '.AAA.OO.AAA.']
const TAIL = [['..N.', '.NO.', 'NOO.', 'OOO.', 'OO..'], ['...N', '..NO', '.NOO', 'OOON', 'OON.']]
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0 }) {
  const c = canvas()
  put(c, TAIL[tail], 19, 21 - up)
  put(c, SIT, 8, 21 - up)
  if (arms) { put(c, ['AA', 'OO', 'OO'], 5, 21 - up); put(c, ['AA', 'OO', 'OO'], 21, 21 - up) }
  head(c, 6 + dx, 12 + dy, e, tail)
  return c
}
// Low to the ground, a fin along the tail.
function side(step) {
  const c = canvas(), bob = step % 2
  put(c, bob ? ['....NN', '..NNON', 'NNOOON', 'OOOOO.', 'OOO...'] : ['...NN.', '.NNON.', 'NOOOON', 'OOOOON', 'OOO...'], 22, 18)
  for (const x of [[9, 18], [11, 20], [9, 18], [8, 17]][step]) put(c, ['oo', 'oo', 'AA'], x, 24)
  put(c, ['.NNNNNNN..', 'OOOOOOOOOO', 'OOOOOOOOOO', 'OOOOOOOOOO', 'CCCCCCCCOO'], 14, 20 - bob)
  for (const x of [[12, 21], [11, 20], [12, 21], [14, 22]][step]) put(c, ['OO', 'OO', 'AA'], x, 24)
  head(c, 4, 13 - bob, 'open', bob)
  return c
}
function loaf(breath) {
  const c = canvas()
  put(c, ['....NN', '..NNON', 'NNOOON', 'OOOOON', 'OOOO..'], 22, 22)
  put(c, ['..NNNNN..', '.OOOOOOO.', ...(breath ? ['OOOOOOOOO'] : []), 'OOOOOOOOO', 'OOOOOOOOO', 'CCCCCCCOO'], 16, breath ? 21 : 22)
  head(c, 4, 17, 'sleep', breath)
  return c
}
function held(i) {
  const c = canvas()
  put(c, i ? ['ON.', 'OON', 'NON', '.N.'] : ['.NO', 'NOO', 'NON', '.N.'], 12, 23)
  put(c, ['OOOOOOOOOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', '.OOOOOOOO.'], 9, 18)
  put(c, ['OO', 'AA'], i ? 7 : 6, 19)
  put(c, ['OO', 'AA'], i ? 20 : 21, 19)
  head(c, 6, 9, 'wide', i)
  return c
}
const BUB = [['UU', 'UU'], ['.UU.', 'UWUU', 'UUUU', '.UU.'], ['.UUU.', 'UWUUU', 'UUUUU', 'UUUUU', '.UUU.']]
const quirk = () => [0, 1, 2, 3].map((i) => [front({ eyes: i === 3 ? 'happy' : 'open', tail: i % 2 }), 4, (c) => {
  if (i === 0) put(c, BUB[0], 13, 18)
  if (i === 1) put(c, BUB[1], 12, 17)
  if (i === 2) { put(c, BUB[2], 4, 4); put(c, BUB[0], 13, 18) }
  if (i === 3) { put(c, BUB[1], 20, 3); put(c, BUB[0], 6, 1); put(c, BUB[0], 12, 6) }
}])
export const frames = moods({ eyeAt: [9,17,16], front, side, loaf, held, quirk, top: 11, zx: 18 })
