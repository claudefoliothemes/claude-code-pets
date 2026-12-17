// Pretzel, a red dachshund with a teal collar. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, mouth, PROPS } from './rig.mjs'

export const name = 'pretzel-dachshund', label = 'Pretzel', kind = 'dachshund'
export const description = 'Pretzel, a long pixel dachshund that lives on top of your Claude Code message box. Pretzel types while Claude edits, sniffs around with a magnifying glass while Claude reads, fetches a bone between jobs, and naps when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'dog', 'dachshund', 'wiener-dog', 'buddy', 'companion', 'pixel-art', 'cute']
export const palette = { ...PROPS, K: '#3b1f16', O: '#c9713f', o: '#97492a', C: '#f6d1a0', A: '#f6d1a0', N: '#39b5a5', n: '#ffd75e', B: '#fff6e6' }

const HEAD = [
  '....OOOOOOOO....',
  '..OOOOOOOOOOOO..',
  '.oOOOOOOOOOOOOo.',
  'ooOOCCOOOOCCOOoo',
  'ooOOOOOOOOOOOOoo',
  'ooOOOOOOOOOOOOoo',
  'ooOOOOOOOOOOOOoo',
  'oo.OCCCKKCCCO.oo',
  'oo.CCCCKKCCCC.oo',
  'oo.CCCCCCCCCC.oo',
  '.o..CCCCCCCC..o.',
]
function head(c, x, y, kind, ears = 0) {
  put(c, HEAD, x, y)
  if (ears) { put(c, ['oo', 'oo', 'oo'], x - 1, y + 3); put(c, ['oo', 'oo', 'oo'], x + 15, y + 3) }
  eyes(c, kind, x + 4, x + 10, y + 4)
  if (kind === 'happy') put(c, ['KKKK', '.RR.', '.RR.'], x + 6, y + 9)
  else mouth(c, kind, x + 6, y + 9)
}
const SIT = ['..NNNNNNNN..', '.OOCCnnCCOO.', '.OOCCCCCCOO.', 'OOOCCCCCCOOO', 'OOOOCCCCOOOO', 'OCCOOOOOOCCO']
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0, low = false }) {
  const c = canvas()
  put(c, tail ? ['...O', '..OO', 'OOO.'] : ['.O', 'OO', 'OO'], 19, 22 - up)
  put(c, SIT, 8, 21 - up)
  if (arms) { put(c, ['CC', 'OO', 'OO'], 5, 20 - up); put(c, ['CC', 'OO', 'OO'], 21, 20 - up) }
  head(c, 6 + dx, 10 + dy, e, arms ? 1 : 0)
  return c
}
// Long and low: the head leaves the picture's left edge almost no room.
function side(step) {
  const c = canvas(), bob = step % 2
  const far = [[9, 21], [11, 23], [9, 21], [8, 20]][step], near = [[12, 24], [11, 23], [12, 24], [14, 25]][step]
  for (const x of far) put(c, ['oo', 'oo', 'CC'], x, 24)
  put(c, bob ? ['.O', 'OO', 'O.'] : ['O.', 'OO', 'OO'], 25, 17 - bob)
  put(c, ['OOOOOOOOOOOOOOOOO.', 'OOOOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOOOO', 'OCCCCCCCCCCCCCCCOO'], 8, 21 - bob)
  put(c, ['N', 'N', 'N', 'N'], 13, 20 - bob)
  for (const x of near) put(c, ['OO', 'OO', 'CC'], x, 24)
  head(c, 0, 11 - bob, 'open')
  return c
}
function loaf(breath) {
  const c = canvas()
  put(c, ['...OOOOOOOOOOO..', '.OOOOOOOOOOOOOO.', ...(breath ? ['OOOOOOOOOOOOOOOO'] : []), 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO', 'CCCOOOOOOOOOOCCC'], 11, breath ? 21 : 22)
  head(c, 1, 16, 'sleep')
  return c
}
function held(i) {
  const c = canvas()
  put(c, i ? ['.OO', 'OO.'] : ['OO.', '.OO'], 18, 23)
  put(c, ['.NNNNNNNN.', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOOCCCCOOO'], 9, 17)
  put(c, ['OO', 'CC'], i ? 9 : 10, 24); put(c, ['OO', 'CC'], i ? 17 : 16, 24)
  head(c, 6, 6, 'wide')
  return c
}
const BONE = ['BB........BB', 'BBBBBBBBBBBB', 'BB........BB']
const quirk = () => [0, 1, 2, 1].map((k, i) => [front({ eyes: i % 2 ? 'happy' : 'open', tail: i % 2, dx: 0, dy: i % 2 }), 2, (c) => put(c, BONE, 8, 19 + (i % 2))])
export const frames = moods({ eyeAt: [10,16,14], front, side, loaf, held, quirk, top: 10 })
