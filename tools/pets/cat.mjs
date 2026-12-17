// Mochi, an orange tabby with a cream face. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, mouth, PROPS } from './rig.mjs'

export const name = 'mochi-cat'
export const label = 'Mochi'
export const kind = 'cat'
export const description = 'Mochi, a pixel cat that lives on top of your Claude Code message box. Mochi types while Claude edits, holds up a magnifying glass while Claude reads, jumps for joy when a turn is done, and naps when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'cat', 'buddy', 'companion', 'pixel-art', 'cute', 'animation']
export const palette = {
  ...PROPS,
  K: '#4a2c20', // outline and eyes
  O: '#f5a54e', o: '#dd7f33', // coat and stripes
  C: '#fff3e0', c: '#f3dcc0', A: '#fff3e0', // cream
  P: '#f79aa0', B: '#fbb98f', // nose and ears, blush
}

const HEAD = [
  '.OO..........OO.',
  '.OPO........OPO.',
  '.OPPO..oo..OPPO.',
  '.OOOOOOooOOOOOO.',
  'OOOoOOOooOOOoOOO',
  'OOOOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOO',
  'OBBOCCCPPCCCOBBO',
  '.OOCCCCCCCCCCOO.',
  '..OOCCCCCCCCOO..',
  '....OOOOOOOO....',
]
const HEAD_LOW = ['................', 'OOO..........OOO', '.OPPO..oo..OPPO.', ...HEAD.slice(3)]

function face(c, x, y, mood) {
  eyes(c, mood, x + 3, x + 11, y + 5)
  if (mood === 'wide' || mood === 'oops') put(c, ['KK', 'KK'], x + 7, y + 9)
  else if (mood === 'happy') put(c, ['KKKK', '.PP.'], x + 6, y + 9)
  else mouth(c, mood, x + 6, y + 9)
}

const head = (c, x, y, mood, low = false) => { put(c, low ? HEAD_LOW : HEAD, x, y); face(c, x, y, mood) }

// Sitting, seen from the front. The head covers the top of it.
const SIT = [
  '..OOOOOOOO..',
  '.OOOCCCCOOO.',
  '.OOCCCCCCOO.',
  'OOOCCCCCCOOO',
  'OoOCCCCCCOoO',
  'OOOOCCCCOOOO',
  'OCCCOOOOCCCO',
]
const TAIL_UP = ['.OO', '.oo', '.OO', 'OOo', 'OO.']
const TAIL_OUT = ['....', '....', '.oOO', 'OOOO', 'OO..']

function front({ eyes: e, tail = 0, dy = 0, dx = 0, low = false, arms = false, up = 0 }) {
  const c = canvas()
  put(c, tail && !up ? TAIL_OUT : TAIL_UP, 19, 20 + (tail && !up ? 1 : 0) - up)
  put(c, SIT, 8, 20 - up)
  if (arms) { put(c, ['CC.', 'CC.', 'OO.', 'OOO', '.OOO', '..OO'], 3, 15 - up); put(c, ['.CC', '.CC', '.OO', 'OOO'], 22, 15 - up); put(c, ['OOO', 'OO.'], 21, 19 - up) }
  head(c, 6 + dx, 9 + dy, e, low)
  return c
}

// Walking to the left, the face toward us.
const BODY = [
  '.OOOOOOOOO.',
  'OOoOOoOOooO',
  'OOoOOoOOooO',
  'OOOOOOOOOOO',
  'OCCCCCCCCOO',
]
const LEG = ['OO', 'OO', 'OO', 'CC']
function walk(step) {
  const c = canvas(), bob = step % 2
  const far = [[10, 18], [12, 20], [10, 18], [8, 16]][step], near = [[13, 21], [12, 20], [13, 21], [15, 22]][step]
  put(c, step % 2 ? ['.OO', '.oo', '.OO', '.OO', 'OO.', 'OO.', 'OO.'] : ['..OO', '..oo', '.OO.', '.OO.', 'OO..', 'OO..', 'OO..'], 21, 13 - bob)
  for (const x of far) put(c, ['oo', 'oo', 'oo', 'cc'], x, 23)
  for (const x of near) put(c, LEG, x, 23)
  put(c, BODY, 12, 19 - bob)
  head(c, 2, 10 - bob, 'open')
  return c
}

// Asleep in a loaf.
function sleep(breath) {
  const c = canvas()
  const loaf = ['...OOOOOOOO...', '.OOOoOOoOOOOO.', 'OOOOoOOoOOoOOO', 'OOOOOOOOOOoOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO']
  put(c, breath ? [loaf[0], loaf[1], loaf[1], ...loaf.slice(2)] : loaf, 12, breath ? 19 : 20)
  put(c, ['OOOOOOoOoOO', 'COOOOOoOoO.'], 13, 25)
  head(c, 2, 15, 'sleep', true)
  return c
}

function held(i) {
  const c = canvas()
  put(c, i ? ['OO', 'OO', 'oo', 'OO'] : ['.OO', '.OO', '.oo', 'OO.'], 17, 22)
  put(c, ['.OOOOOOOO.', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOOOOOOOOO'], 9, 18)
  put(c, ['OO', 'OO', 'CC'], i ? 10 : 9, 23)
  put(c, ['OO', 'OO', 'CC'], i ? 16 : 17, 23)
  head(c, 6, 7, 'wide')
  return c
}
// Washing a paw.
const quirk = () => [0, 1, 0, 1, 0, 1].map((i) => {
  const c = front({ eyes: 'shut', dy: i })
  put(c, ['OOO', 'OOO', 'CCC'], 8, 18 + i)
  put(c, ['PP'], 12, 19 + i)
  return [c, 2]
})
export const frames = moods({ eyeAt: [9, 17, 14], front, side: walk, loaf: sleep, held, quirk, top: 9, paw: ['CC', 'OO'] })
