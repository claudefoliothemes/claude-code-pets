// Sesame, a sleek black cat with big yellow-green eyes, white whiskers, a gold bell on a violet
// collar, and a long tail that curls. Always seen from the front, trotting and loafing too. The
// outline is a cool blue-gray instead of a dark one, so a black coat reads on a dark app as well
// as on a light one. Our own character.
import { canvas, put, outline } from './lib.mjs'
import { moods, ART, PROPS } from './rig.mjs'

export const name = 'sesame-black-cat', label = 'Sesame', kind = 'black cat'
export const description = 'Sesame, a pixel black cat with big green eyes, a gold bell, and a long curling tail, that lives on top of your Claude Code message box. Sesame types while Claude edits, looks things over with a magnifying glass while Claude reads, pushes a mug off the edge between jobs, and loafs when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'cat', 'black-cat', 'kitten', 'kitty', 'buddy', 'companion', 'pixel-art', 'cute']
// K the blue-gray edge light, O the coat and o its sheen, V and v the eyes, E the pupils, P the
// nose, the ears and the toe pads, B the blush, M the mouth and shut eyes, U the collar, Y and y
// the bell, A the paws on a keyboard, C the mug and c its shade.
export const palette = { ...PROPS, K: '#6b7796', O: '#1b1c25', o: '#363b50', A: '#363b50', V: '#d6ee4f', v: '#9fc52f', E: '#0d0e13', P: '#f28ba0', B: '#b5506a', M: '#8b95b3', U: '#9a7bff', y: '#d99a22', C: '#fff6e8', c: '#d9cdb8' }

// As tall as it is wide under tall pointed ears: a high forehead, big eyes set low, a tiny nose,
// whiskers on the cheeks, and blush.
const HEAD = [
  '.O..........O.',
  '.OO........OO.',
  'OOPO......OPOO',
  'OOPPO....OPPOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOPPOOOOOO',
  'WWBBOOOOOOBBWW',
  'OOOOOOOOOOOOOO',
  '.WWOOOOOOOOWW.',
  '..OOOOOOOOOO..',
]
// Ears laid back and out to the sides, for when things go wrong.
const HEAD_LOW = ['..............', '..............', 'OO..........OO', 'OPPOO....OOPPO', ...HEAD.slice(4)]
// Eyes four across and five down. For the lopsided ones, the right eye is the left turned over.
const EYES = {
  open: ['.VV.', 'VEWV', 'VEEV', 'VEEV', '.vv.'], left: ['.VV.', 'EWVV', 'EEVV', 'EEVV', '.vv.'], up: ['.EW.', 'VEEV', 'VVVV', 'VVVV', '.vv.'],
  down: ['....', '.VV.', 'VVVV', 'VEWV', '.EE.'], wide: ['.VV.', 'VVVV', 'VEWV', 'VVVV', '.vv.'], half: ['....', 'oooo', 'VEWV', 'VEEV', '.vv.'],
  shut: ['....', '....', 'MMMM', '....', '....'], sleep: ['....', '....', 'M..M', '.MM.', '....'], happy: ['....', '.MM.', 'M..M', '....', '....'],
  oops: ['....', 'MM..', '..MM', 'MM..', '....'], sad: ['....', '..oo', 'ooEV', 'VEWV', '.vv.'], grumpy: ['....', 'oo..', 'VEoo', 'VWEV', '.vv.'],
  glow: ['.VV.', 'VVVV', 'VWWV', 'VVVV', '.VV.'],
}
// The mouth under the nose: a small cat smile unless the face says otherwise.
const MOUTHS = {
  smile: ['M..M', '.MM.'], open: ['MPPM', '.MM.'], frown: ['.MM.', 'M..M'], small: ['....', '.MM.'], oh: ['.MM.', '.MM.'],
}
const RESTING = { happy: 'open', sad: 'frown', grumpy: 'frown', oops: 'frown', half: 'small', sleep: 'small', shut: 'smile', wide: 'oh', glow: 'smile' }
function head(c, x, y, kind, { low = false, mouth = null } = {}) {
  put(c, low ? HEAD_LOW : HEAD, x, y)
  put(c, EYES[kind], x + 1, y + 7)
  put(c, EYES[kind], x + 9, y + 7, { flip: ['oops', 'sad', 'grumpy'].includes(kind) })
  put(c, MOUTHS[mouth ?? RESTING[kind] ?? 'smile'], x + 5, y + 12)
}
// One drawing laid over another, with the edge light between them wherever they meet, so a black
// tail doesn't melt into a black back.
const over = (under, top) => {
  outline(top).forEach((row, y) => row.forEach((ch, x) => { if (top[y][x] !== '.' || (ch !== '.' && under[y][x] !== '.')) under[y][x] = ch }))
  return under
}
// A gap of a square or two shut in between the tail and the body would let the app show through a
// black cat as specks: it is closed with the edge light.
const close = (c) => {
  const lined = outline(c), open = lined.map((row) => row.map(() => false)), todo = []
  const reach = (x, y) => { if (lined[y]?.[x] === '.' && !open[y][x]) { open[y][x] = true; todo.push([x, y]) } }
  lined.forEach((row, y) => row.forEach((_, x) => { if (!y || !x || y === lined.length - 1 || x === row.length - 1) reach(x, y) }))
  while (todo.length) { const [x, y] = todo.pop(); reach(x + 1, y); reach(x - 1, y); reach(x, y + 1); reach(x, y - 1) }
  lined.forEach((row, y) => row.forEach((ch, x) => { if (ch === '.' && !open[y][x]) c[y][x] = 'K' }))
  return c
}
// Sitting, seen from the front: the collar and its bell under the chin, two front legs, and toes.
const SIT = [
  '..OOOOOO..',
  '..UUUUUU..',
  '.OOOYYOOO.',
  '.OOOYyOOO.',
  '.OOOooOOO.',
  'OOOOooOOOO',
  'OooOooOooO',
]
// The tail stands up behind on the right, as [rows, top]: curled over at the tip, flicked out,
// straight up for a greeting, puffed up in a fright, and laid along the ground.
const LOWER = ['...OO..', '...OO..', '...OO..', '...OO..', '..OOO..', '..OO...', '.OOO...', '.OO....', 'OOO....', 'OO.....', 'OO.....']
const TAILS = {
  curl: [['...OOO.', '..OO.OO', '..O..OO', '.....OO', '....OO.', '...OOO.', ...LOWER], 10],
  flick: [['.....OO', '....OOO', '....OO.', '....OO.', '...OOO.', '...OO..', ...LOWER], 10],
  up: [['....OO.', '....OO.', '....OO.', '....OO.', '....OO.', '....OO.', '....OO.', '...OOO.', '...OO..', '...OO..', ...LOWER], 6],
  puff: [['...OO..', '..OOOO.', '.OOOOOO', '..OOOOO', '.OOOOO.', '..OOOOO', '.OOOOO.', '..OOOO.', '..OOOO.', '...OOO.', '...OO..', '...OO..', '..OOO..', '..OO...', '.OOO...', '.OO....', 'OOO....', 'OO.....', 'OO.....'], 8],
  low: [['.....oO', 'OOOOOOO', 'OOOOOO.'], 24],
}
// `tail` is 0 curled, 1 flicked, or a name from TAILS. `feet`: both down, the left or right one
// lifted, or both tucked for a hop. `reach` is how far a front paw stretches out to the left, for
// the mug.
function front({ eyes: e = 'open', dy = 0, dx = 0, tail = 0, up = 0, low = false, mouth = null, feet = 'down', reach = null }) {
  const behind = canvas(), c = canvas()
  const [rows, top] = TAILS[tail === 0 ? 'curl' : tail === 1 ? 'flick' : tail]
  put(behind, rows, 20, top - up)
  put(c, SIT, 9, 20 - up)
  if (feet === 'left' || feet === 'tuck') put(c, ['Ooo', '___'], 9, 25 - up)
  if (feet === 'right' || feet === 'tuck') put(c, ['ooO', '___'], 16, 25 - up)
  if (reach !== null) put(c, ['oOOOOO', 'oOOOOO'], 8 - reach, 23)
  head(c, 7 + dx, 5 + dy, e, { low, mouth })
  return close(over(behind, c))
}
// Getting about: a soft trot toward you, one front paw and then the other, the tail swaying.
const side = (step) => front([
  { eyes: 'open', feet: 'left', dx: -1, tail: 1 },
  { eyes: 'open', up: 1, dy: -1 },
  { eyes: 'open', feet: 'right', dx: 1 },
  { eyes: 'open', up: 1, dy: -1, tail: 1 },
][step])
// Asleep in a loaf, facing you: paws tucked under, the back a round hill behind the head, and the
// tail pulled round in front.
const HILL = ['....OOOOOOOOOOOOOOOO....', '..OOOOOOOOOOOOOOOOOOOO..', '.OOOOOOOOOOOOOOOOOOOOOO.', ...Array(6).fill('OOOOOOOOOOOOOOOOOOOOOOOO')]
function loaf(breath) {
  const hill = canvas(), c = canvas(), tail = canvas()
  put(hill, breath ? [HILL[0], HILL[1], HILL[1], ...HILL.slice(2)] : HILL, 2, breath ? 17 : 18)
  head(c, 7, 9, 'sleep')
  put(tail, ['.oO..............', 'OOOOOOOOOOOOOOOOO', '.OOOOOOOOOOOOOOO.'], 8, 24)
  return close(over(over(hill, c), tail))
}
// Picked up by the scruff: long and limp, eyes wide, the tail swinging.
function held(i) {
  const behind = canvas(), c = canvas()
  put(behind, i ? ['OO...', 'OOO..', '.OOO.', '..OO.', '..OO.', '..OOO', '...OO'] : ['.OO', '.OO', 'OOO', 'OO.', 'OO.', 'OOO', '.OO'], i ? 16 : 17, 20)
  put(c, ['.OOOOOO.', '.UUUUUU.', 'OOOYYOOO', 'OOOYyOOO', 'OOOOOOOO', 'OOOOOOOO', 'OOOOOOOO', '.OOOOOO.'], 10, 17)
  put(c, ['OO', 'oo'], 9, 20); put(c, ['OO', 'oo'], 17, 20)
  put(c, ['OO', 'OO', 'oo'], i ? 11 : 10, 25); put(c, ['OO', 'OO', 'oo'], i ? 15 : 16, 25)
  head(c, 7, 2, 'wide')
  return close(over(behind, c))
}
// A mug, set down too close to the edge, still warm.
const MUG = ['..CCCC', 'CCCCCc', 'C.CCCc', 'CCCCCc', '..Cccc']
const mug = (x, steam = -1) => (c) => { put(c, MUG, x, 22); if (steam >= 0) put(c, steam ? ['.W', 'W.'] : ['W.', '.W'], x + 3, 18) }
const crash = (c) => { put(c, ['Y.Y', '.W.', 'Y.Y'], 3, 23); put(c, ['C'], 7, 26) }
// The classic crime. Sesame looks at the mug, looks at you, and taps it twice to see what you will
// do. Then it goes over the edge, and Sesame is pleased. Last, a slow blink in which the eyes glow.
// A trick runs 48 ticks and a move between jobs 40, so the last ticks only hold the pose.
const quirk = () => [
  [front({ eyes: 'left' }), 2, mug(3, 0)],
  [front({ eyes: 'left', tail: 1 }), 2, mug(3, 1)],
  [front({ eyes: 'open' }), 3, mug(3, 0)],
  [front({ eyes: 'open', reach: 1 }), 2, mug(3)],
  [front({ eyes: 'open', reach: 2, tail: 1 }), 1, mug(2)],
  [front({ eyes: 'open', reach: 1, tail: 1 }), 2, mug(2)],
  [front({ eyes: 'open', reach: 3 }), 1, mug(1)],
  [front({ eyes: 'half', reach: 1 }), 3, mug(1)],
  [front({ eyes: 'left', reach: 5, tail: 1 }), 1, mug(-2)],
  [front({ eyes: 'left', reach: 5, tail: 1 }), 2, crash],
  [front({ eyes: 'wide' }), 2],
  [front({ eyes: 'happy', tail: 1 }), 3],
  [front({ eyes: 'happy' }), 2],
  [front({ eyes: 'shut', mouth: 'smile' }), 2],
  [front({ eyes: 'glow', tail: 1 }), 4],
  [front({ eyes: 'shut', mouth: 'smile', tail: 1 }), 1],
  [front({ eyes: 'happy' }), 15],
]
const BANG = ['YY', 'YY', 'YY', '..', 'YY']
const own = () => ({
  // Sitting: slow blinks, a flick of the tail, and a look to the side now and then.
  sit: [
    [front({ eyes: 'open' }), 16], [front({ eyes: 'shut' }), 1], [front({ eyes: 'open' }), 6],
    [front({ eyes: 'open', tail: 1 }), 2], [front({ eyes: 'open' }), 3], [front({ eyes: 'open', tail: 1 }), 2], [front({ eyes: 'open' }), 8],
    [front({ eyes: 'half' }), 3], [front({ eyes: 'shut' }), 2], [front({ eyes: 'half' }), 2], [front({ eyes: 'open' }), 6],
    [front({ eyes: 'left' }), 5], [front({ eyes: 'left', tail: 1 }), 2], [front({ eyes: 'open' }), 4],
  ],
  look: [[front({ eyes: 'left' }), 6], [front({ eyes: 'left', tail: 1 }), 3], [front({ eyes: 'open' }), 4], [front({ eyes: 'up', tail: 1 }), 6]],
  // A hop with the tail straight up and the paws tucked.
  happy: [0, 1, 2, 3].map((i) => {
    const hop = [0, 2, 4, 2][i]
    return [front({ eyes: 'happy', dy: -hop, up: hop, tail: 'up', feet: i ? 'tuck' : 'down' }), i ? 1 : 2, (c) => { if (i) { put(c, ART.spark, i === 2 ? 2 : 1, i === 2 ? 2 : 5); if (i === 2) put(c, ART.spark, 1, 12) } }]
  }),
  love: [0, 1].map((i) => [front({ eyes: 'happy', dy: i, tail: i ? 'up' : 0 }), 3, (c) => { put(c, ART.bigHeart, 11, 0); put(c, ART.heart, 2, 4 - i * 2) }]),
  // A fright: up on the toes, ears back, the tail a bottle brush.
  shock: [
    [front({ eyes: 'wide', up: 2, dy: -2, low: true, tail: 'puff' }), 2, (c) => put(c, BANG, 2, 2)],
    [front({ eyes: 'wide', low: true, tail: 'puff' }), 6, (c) => put(c, BANG, 2, 4)],
  ],
  oops: [0, 1].map((i) => [front({ eyes: 'oops', dx: i, low: true, tail: 'low' }), 2, (c) => put(c, ART.drop, 2, 7 + i * 2)]),
  // The tail taps, and a small sigh drifts off.
  bored: [0, 1, 2].map((i) => [front({ eyes: 'half', tail: i === 1 ? 1 : 0 }), 6, (c) => { if (i) put(c, i > 1 ? ['W.', '.W'] : ['W'], 5 - i * 2, 19 - i * 2) }]),
  sleepy: [[front({ eyes: 'half', tail: 'low' }), 8], [front({ eyes: 'shut', dy: 1, tail: 'low', mouth: 'small' }), 7, (c) => put(c, ART.z, 23, 3)], [front({ eyes: 'half', dy: 1, tail: 'low' }), 3]],
  sleep: [0, 1].map((i) => [loaf(i), 10, (c) => { put(c, ART.z, 22, 7 - i); put(c, ART.zBig, 23, 1 - i) }]),
  // Shades sit over shut eyes, in gold frames so they show on a black face.
  cool: [0, 1].map((i) => {
    const c = front({ eyes: 'shut', mouth: 'smile', tail: i })
    put(c, ['YYYYYYYYYYYYYY', 'YDDDDYYYYDDDDY', 'YDWDDY..YDWDDY', '.yyyy....yyyy.'], 7, 12)
    return [c, 6, (top) => put(top, ART.spark, i ? 23 : 2, 3 - i * 2)]
  }),
  curious: [0, 1].map((i) => [front({ eyes: 'up', tail: i }), 6, (c) => put(c, ['YYY', '..Y', '.YY', '...', '.Y.'], 2, 1 + i)]),
  grumpy: [0, 1].map((i) => [front({ eyes: 'grumpy', dx: i, low: true, tail: i ? 1 : 0 }), 4, (c) => put(c, i ? ['R.R.', '.R.R', 'R.R.'] : ['.R.R', 'R.R.', '.R.R'], 1, 3)]),
})
export const frames = moods({ eyeAt: [9, 17, 14], front, side, loaf, held, quirk, own, top: 5, paw: ['oo', 'OO'] })
