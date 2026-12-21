// Honey, a cream long-haired dachshund puppy with big feathery ears and a teal collar. Our own
// character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, mouth, PROPS, ART } from './rig.mjs'

export const name = 'honey-dachshund', label = 'Honey', kind = 'cream dachshund'
export const description = 'Honey, a pixel cream dachshund puppy with long feathery ears that lives on top of your Claude Code message box. Honey types while Claude edits, sniffs around with a magnifying glass while Claude reads, rests chin on paws and looks up at you between jobs, and naps when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'dog', 'dachshund', 'long-haired', 'puppy', 'wiener-dog', 'buddy', 'companion', 'pixel-art', 'cute']
// O the coat, o its shade, C the pale muzzle, chest and paws, F the ear feathers and f their
// darker strands, N and n the patterned collar.
export const palette = { ...PROPS, K: '#3a2a22', O: '#f1d096', o: '#d9aa66', C: '#fdecc9', A: '#fdecc9', F: '#f8e0b2', f: '#dfb878', N: '#3f8fa3', n: '#cdeaec', B: '#fff6e6' }

// The face is the dachshund's own; the ears are long hair, in strands, hanging past the chin.
const HEAD = [
  '....OOOOOOOO....',
  '..OOOOOOOOOOOO..',
  '.FOOOOOOOOOOOOF.',
  'FFOOCCOOOOCCOOFF',
  'FFOOOOOOOOOOOOFF',
  'FfOOOOOOOOOOOOfF',
  'FFOOOOOOOOOOOOFF',
  'Ff.OCCCKKCCCO.fF',
  'FF.CCCCKKCCCC.FF',
  'fF.CCCCCCCCCC.Ff',
  'FF..CCCCCCCC..FF',
  'Ff............fF',
  '.F............F.',
]
function head(c, x, y, kind, ears = 0) {
  put(c, HEAD, x, y)
  // Where there is room beside the head, the ears are fuller still.
  if (x > 0) { put(c, ['F', 'F', 'f', 'F', 'F', 'f', 'F'], x - 1, y + 4); put(c, ['F', 'F', 'f', 'F', 'F', 'f', 'F'], x + 16, y + 4) }
  if (ears) { put(c, ['FF', 'Ff', 'FF'], x - 2, y + 3); put(c, ['FF', 'fF', 'FF'], x + 16, y + 3) }
  eyes(c, kind, x + 4, x + 10, y + 4)
  if (kind === 'happy') put(c, ['KKKK', '.RR.', '.RR.'], x + 6, y + 9)
  else mouth(c, kind, x + 6, y + 9)
}
const SIT = ['..NnNNnNNn..', '.OOCCNNCCOO.', '.OOCCCCCCOO.', 'OOOCCCCCCOOO', 'OOOFCCCCFOOO', 'OCCOFOOFOCCO']
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0, low = false }) {
  const c = canvas()
  // The tail is a plume.
  put(c, tail ? ['..FF', '.FFf', 'FFO.'] : ['.F', 'FF', 'fF', 'OF'], 19, (tail ? 22 : 21) - up)
  put(c, SIT, 8, 21 - up)
  if (arms) { put(c, ['CC', 'OO', 'OO'], 5, 20 - up); put(c, ['CC', 'OO', 'OO'], 21, 20 - up) }
  head(c, 6 + dx, 10 + dy, e, arms ? 1 : 0)
  return c
}
// Long and low, with a fringe of hair under the belly and a plume of a tail.
function side(step) {
  const c = canvas(), bob = step % 2
  const far = [[9, 21], [11, 23], [9, 21], [8, 20]][step], near = [[12, 24], [11, 23], [12, 24], [14, 25]][step]
  for (const x of far) put(c, ['oo', 'oo', 'CC'], x, 24)
  put(c, bob ? ['.FF', 'FFf', 'FO.'] : ['FF.', 'fFF', '.OF'], 25, 17 - bob)
  put(c, ['OOOOOOOOOOOOOOOOO.', 'OOOOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOOOO', 'OCCCCCCCCCCCCCCCOO', '..F.f.F.f.F.f.F...'], 8, 21 - bob)
  put(c, ['N', 'n', 'N', 'N'], 13, 20 - bob)
  for (const x of near) put(c, ['OO', 'OO', 'CC'], x, 24)
  head(c, 0, 11 - bob, 'open')
  return c
}
function loaf(breath) {
  const c = canvas()
  put(c, ['.FF', 'FFf'], 24, 21)
  put(c, ['...OOOOOOOOOOO..', '.OOOOOOOOOOOOOO.', ...(breath ? ['OOOOOOOOOOOOOOOO'] : []), 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO', 'CCCOOOOOOOOOOCCC'], 11, breath ? 21 : 22)
  head(c, 1, 15, 'sleep')
  return c
}
function held(i) {
  const c = canvas()
  put(c, i ? ['.FF', 'FF.'] : ['FF.', '.FF'], 18, 23)
  put(c, ['.NnNNnNNn.', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOFCCCCFOO', 'OOOCCCCOOO'], 9, 17)
  put(c, ['OO', 'CC'], i ? 9 : 10, 24); put(c, ['OO', 'CC'], i ? 17 : 16, 24)
  head(c, 6, 6, 'wide')
  return c
}
// Honey's own move: down on the belly with chin on paws, looking up, the tail sweeping behind.
function rest(kind, sweep) {
  const c = canvas()
  put(c, sweep ? ['FF.', 'fFF', '.FF'] : ['.FF', 'FFf', 'FF.'], 24, sweep ? 19 : 20)
  put(c, ['...OOOOOOOOOOO.', '.OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOO', 'CCOOOOOOOOOOOCC'], 11, 22)
  head(c, 3, 14, kind)
  put(c, ['CCC..CCC', 'CCC..CCC'], 7, 25)
  return c
}
const quirk = () => [
  [front({ eyes: 'open', tail: 1 }), 2],
  [rest('open', 0), 5],
  [rest('up', 1), 5],
  [rest('up', 0), 3],
  [rest('shut', 1), 1],
  [rest('happy', 0), 6, (c) => put(c, ART.heart, 21, 12)],
  [rest('open', 1), 4],
  [front({ eyes: 'happy', tail: 1 }), 3],
]
export const frames = moods({ eyeAt: [10, 16, 14], front, side, loaf, held, quirk, top: 10 })
