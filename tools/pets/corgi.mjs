// Biscuit, a fawn and white corgi in a red bandana. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, mouth, PROPS } from './rig.mjs'

export const name = 'biscuit-corgi', label = 'Biscuit', kind = 'corgi'
export const description = 'Biscuit, a pixel corgi with big ears and short legs that lives on top of your Claude Code message box. Biscuit types while Claude edits, sniffs things out with a magnifying glass while Claude reads, sploots between jobs, and naps when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'dog', 'corgi', 'puppy', 'buddy', 'companion', 'pixel-art', 'cute']
export const palette = { ...PROPS, K: '#4a2a18', O: '#eb9a45', o: '#c8752c', C: '#fff8ec', A: '#fff8ec', P: '#f6a7a0', N: '#e2504c', n: '#b93a3c' }

// Big upright ears, and a white blaze running down to a white muzzle.
const HEAD = [
  '.OO..........OO.',
  'OOOO........OOOO',
  'OPPO........OPPO',
  'OPPOOOOCCOOOOPPO',
  '.OOOOOOCCOOOOOO.',
  '.OOOOOOCCOOOOOO.',
  '.OOOOOOCCOOOOOO.',
  '.OOOOCCCCCCOOOO.',
  '..OCCCCKKCCCCO..',
  '..CCCCCCCCCCCC..',
  '...CCCCCCCCCC...',
]
// Ears back and down, for when things go wrong.
const HEAD_LOW = ['................', '................', 'OOO..........OOO', 'OPPOOOOCCOOOOPPO', ...HEAD.slice(4)]
function head(c, x, y, kind, { low = false, tongue = false } = {}) {
  put(c, low ? HEAD_LOW : HEAD, x, y)
  eyes(c, kind, x + 4, x + 10, y + 4)
  if (kind === 'happy' || tongue) put(c, ['KKKK', '.RR.', '.RR.'], x + 6, y + 9)
  else mouth(c, kind, x + 6, y + 9)
}
const SIT = ['..NNNNNNNN..', '.OOCNNNNCOO.', '.OOCCnnCCOO.', 'OOOCCCCCCOOO', 'OOOOCCCCOOOO', 'CCCOOOOOOCCC']
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0, low = false }) {
  const c = canvas()
  // No tail to speak of: a tuft that wiggles.
  put(c, tail ? ['.O', 'OC', 'O.'] : ['O.', 'OC', '.O'], 20, 22 - up)
  put(c, SIT, 8, 21 - up)
  if (arms) { put(c, ['CC', 'OO', 'OO'], 5, 20 - up); put(c, ['CC', 'OO', 'OO'], 21, 20 - up) }
  head(c, 6 + dx, 10 + dy, e, { low })
  return c
}
// A long body on very short legs, white at the chest and the rump.
function side(step) {
  const c = canvas(), bob = step % 2
  const far = [[10, 20], [12, 22], [10, 20], [9, 19]][step], near = [[13, 23], [12, 22], [13, 23], [15, 24]][step]
  for (const x of far) put(c, ['oo', 'CC'], x, 25)
  put(c, bob ? ['O.', 'OC'] : ['.O', 'OC'], 25, 19 - bob)
  put(c, ['.OOOOOOOOOOOOOOO.', 'OOOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOOC', 'CCCCCOOOOOOOOOOCC', '.CCCCOOOOOOOOOOC.'], 9, 20 - bob)
  put(c, ['N', 'N', 'N', 'n'], 14, 20 - bob)
  for (const x of near) put(c, ['OO', 'CC'], x, 25)
  head(c, 0, 10 - bob, 'open')
  return c
}
function loaf(breath) {
  const c = canvas()
  put(c, ['...OOOOOOOOOO...', '.OOOOOOOOOOOOOC.', ...(breath ? ['OOOOOOOOOOOOOOCC'] : []), 'OOOOOOOOOOOOOOCC', 'OOOOOOOOOOOOOOOC', 'CCCOOOOOOOOOOCCC'], 11, breath ? 21 : 22)
  head(c, 1, 16, 'sleep', { low: true })
  return c
}
function held(i) {
  const c = canvas()
  put(c, i ? ['.O', 'OC'] : ['O.', 'CO'], 18, 23)
  put(c, ['.NNNNNNNN.', 'OOCNNNNCOO', 'OOCCnnCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOOCCCCOOO'], 9, 17)
  put(c, ['OO', 'CC'], i ? 9 : 10, 24)
  put(c, ['OO', 'CC'], i ? 17 : 16, 24)
  head(c, 6, 6, 'wide')
  return c
}
// The sploot: flat on the belly, back feet out to the sides.
function sploot(kind, tongue = false) {
  const c = canvas()
  put(c, ['..OOOOOOOOOOOOOOOOOO..', 'OOOOOOOOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOOOOOOOO', 'oOOOOOOOOOOOOOOOOOOOOo', '.oooooooooooooooooooo.'], 3, 22)
  put(c, ['CC', 'CC'], 1, 25)
  put(c, ['CC', 'CC'], 25, 25)
  head(c, 6, 15, kind, { tongue })
  put(c, ['CCC'], 7, 26)
  put(c, ['CCC'], 18, 26)
  return c
}
const quirk = () => [
  [front({ eyes: 'open', tail: 1 }), 2],
  [sploot('open'), 5],
  [sploot('shut'), 1],
  [sploot('open', true), 6],
  [sploot('happy'), 7],
  [sploot('open', true), 5],
  [front({ eyes: 'happy', tail: 1 }), 3],
]
export const frames = moods({ eyeAt: [10, 16, 14], front, side, loaf, held, quirk, top: 10 })
