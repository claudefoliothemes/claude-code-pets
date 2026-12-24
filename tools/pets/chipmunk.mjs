// Hazel, a rust-red chipmunk with big round eyes, a striped face, a tail that wags, and cheeks that
// hold a surprising amount. Always seen from the front, walking and sleeping too. Drawn from photos
// of real ones. Our own character.
import { canvas, put, outline } from './lib.mjs'
import { moods, mouth, ART, PROPS } from './rig.mjs'

export const name = 'hazel-chipmunk', label = 'Hazel', kind = 'chipmunk'
export const description = 'Hazel, a pixel chipmunk with a striped face, a bushy tail that wags, and very roomy cheeks that lives on top of your Claude Code message box. Hazel types while Claude edits, looks things over with a magnifying glass while Claude reads, stuffs acorns away between jobs, and curls up in that tail when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'chipmunk', 'squirrel', 'woodland', 'buddy', 'companion', 'pixel-art', 'cute']
export const palette = { ...PROPS, K: '#33190c', E: '#1d0f0a', O: '#c96f35', o: '#95481f', T: '#eab67a', C: '#fff6e6', B: '#5b2d17', A: '#ffdcae', P: '#f8a498', N: '#d8695c', H: '#e0a03e', h: '#bd7a28', n: '#7d4c26' }

// As tall as it is wide: small round ears, a high rust forehead with a dark stripe, big eyes set low
// in cream, and soft tan cheeks that blush.
const HEAD = [
  '..............',
  '.OOO......OOO.',
  'OPPPO....OPPPO',
  'OPPOOOBBOOOPPO',
  '.OOOOOBBOOOOO.',
  'OOOOOOBBOOOOOO',
  'OOCCCOOOOCCCOO',
  'OCCCCCOOCCCCCO',
  'OCCCCCOOCCCCCO',
  'TCCCCCOOCCCCCT',
  'TTCCCCNNCCCCTT',
  'TPPCCCCCCCCPPT',
  '.TTCCCCCCCCTT.',
]
const HEAD_LOW = ['..............', '..............', '..............', '...OOOBBOOO...', '.OOOOOBBOOOOO.', 'OPPOOOBBOOOPPO', ...HEAD.slice(6)]
// Eyes three across and four down, each with a glint. For the lopsided ones, the right eye is the
// left turned over.
const EYES = {
  open: ['EEE', 'EWE', 'EEE', 'EEE'], left: ['EEE', 'WEE', 'EEE', 'EEE'], up: ['EWE', 'EEE', 'EEE', 'EEE'], down: ['...', 'EEE', 'EEE', 'EWE'],
  wide: ['EEE', 'WWE', 'WEE', 'EEE'], half: ['OOO', 'OOO', 'EEE', 'EEE'], shut: ['...', '...', 'EEE', '...'], sleep: ['...', '...', 'EEE', '...'],
  happy: ['...', '.E.', 'E.E', '...'], oops: ['...', 'E..', '.EE', 'E..'], sad: ['...', '..E', 'EEE', 'EWE'], grumpy: ['E..', 'EEE', 'EWE', 'EEE'],
}
// Cheeks with something in them: 0 none, 1 one side, 2 both.
function head(c, x, y, kind, { low = false, full = 0 } = {}) {
  put(c, low ? HEAD_LOW : HEAD, x, y)
  if (full > 0) put(c, ['..TT', '.TTT', 'TTTC', 'TPPC', 'TTTC', '.TTT'], x - 2, y + 7)
  if (full > 1) put(c, ['TT..', 'TTT.', 'CTTT', 'CPPT', 'CTTT', 'TTT.'], x + 12, y + 7)
  put(c, EYES[kind], x + 2, y + 6)
  put(c, EYES[kind], x + 9, y + 6, { flip: ['oops', 'sad', 'grumpy'].includes(kind) })
  if (full) put(c, ['.KK.'], x + 5, y + 12)
  else if (kind === 'happy') put(c, ['KRRK', '.KK.'], x + 5, y + 11)
  else mouth(c, kind, x + 5, y + 11)
}
// The tail stands up behind, dark down the middle. It wags from the root: the tip swings `way` squares
// to the side, and the rest follows less and less.
const TAIL = ['..OOO.', '.OBBOO', 'OOBBBO', 'OBBBBO', 'OBBBBO', 'OBBBOO', 'OOBBO.', '.OBBO.', '.OBBO.', 'OOBO..', 'OBOO..', 'OOO...']
const tailAt = (c, x, y, way) => TAIL.forEach((row, i) => put(c, [row], x + Math.round(way * (1 - i / 10)), y + i + (way && i < 2 ? Math.abs(way) > 2 ? 1 : 0 : 0)))
// One drawing laid over another, with a dark edge between them wherever they meet, so a full cheek
// doesn't melt into the tail.
const over = (under, top) => {
  outline(top).forEach((row, y) => row.forEach((ch, x) => { if (top[y][x] !== '.' || (ch !== '.' && under[y][x] !== '.')) under[y][x] = ch }))
  return under
}
const BODY = ['..TCCCCT..', '.OAACCAAO.', '.OAACCAAO.', 'OOTCCCCTOO', 'OOTCCCCTOO']
const ACORN = ['..n..', '.nnn.', 'nnnnn', 'HHHHh', '.HHh.', '..h..']
// `tail` is 0 at rest, 1 swung out, -1 swung in behind the head. `feet`: both down, or the left or
// right one lifted, or both tucked for a hop.
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0, low = false, full = 0, acorn = null, feet = 'down' }) {
  const behind = canvas(), c = canvas()
  tailAt(behind, 19, 13 - up, tail * 2)
  put(c, BODY, 9, 21 - up)
  if (feet === 'tuck') put(c, ['.AA....AA.'], 9, 26 - up)
  else {
    put(c, ['AAA'], 9, (feet === 'left' ? 25 : 26) - up)
    put(c, ['OCCO'], 12, 26 - up)
    put(c, ['AAA'], 16, (feet === 'right' ? 25 : 26) - up)
  }
  if (arms) { put(c, ['AA', 'OO', 'OO'], 6, 20 - up); put(c, ['AA', 'OO', 'OO'], 20, 20 - up) }
  head(c, 7 + dx, 8 + dy, e, { low, full })
  if (acorn !== null) { put(c, ACORN, 11, 21 - acorn); put(c, ['AA', 'AA'], 9, 23 - acorn); put(c, ['AA', 'AA'], 16, 23 - acorn) }
  return over(behind, c)
}
// Getting about: small hops toward you, tail swinging the other way each time.
const side = (step) => front([
  { eyes: 'open', tail: 1, feet: 'left', dx: -1 },
  { eyes: 'open', tail: 0, feet: 'tuck', up: 2, dy: -2 },
  { eyes: 'open', tail: -1, feet: 'right', dx: 1 },
  { eyes: 'open', tail: 0, feet: 'tuck', up: 2, dy: -2 },
][step])
// Asleep on folded paws, facing you, with the tail pulled round in front like a blanket.
function loaf(breath) {
  const c = canvas(), blanket = canvas()
  put(c, ['....OOOOOOOO....', '..OOOOOOOOOOOO..', '.OOOOOOOOOOOOOO.', 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO'], 5, breath ? 19 : 20)
  head(c, 4, 13, 'sleep', { low: true })
  put(c, ['AAA'], 5, 26); put(c, ['AAA'], 11, 26)
  put(blanket, ['...OOO.', '..OOBOO', '.OOBBBO', '.OBBBBO', '.OBBBBO', '.OBBBOO', 'OOBBBO.', 'OBBBOO.', 'OOOOO..'], 19, breath ? 17 : 18)
  put(blanket, ['...OOOO', 'OOOBBBB', 'OBBBBBO', '.OOOOO.'], 15, 23)
  return over(c, blanket)
}
function held(i) {
  const behind = canvas(), c = canvas()
  tailAt(behind, 18, 15, i ? 2 : -2)
  put(c, ['.OCCCCCCO.', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', '.OOCCCCOO.'], 9, 17)
  put(c, ['AA'], 8, 19); put(c, ['AA'], 18, 19)
  put(c, ['OO', 'AA'], i ? 9 : 10, 24)
  put(c, ['OO', 'AA'], i ? 17 : 16, 24)
  head(c, 7, 4, 'wide')
  return over(behind, c)
}
// A few wags, two ticks a swing.
const wag = (pose, times) => Array.from({ length: times * 2 }, (_, i) => [front({ ...pose, tail: i % 2 ? -1 : 1 }), 2])
// One acorn, then another, and nowhere left to put a third.
const quirk = () => [
  [front({ eyes: 'down', acorn: 0 }), 5],
  [front({ eyes: 'open', acorn: 2, tail: 1 }), 2],
  [front({ eyes: 'shut', full: 1 }), 1],
  [front({ eyes: 'happy', full: 1, tail: 1 }), 3],
  [front({ eyes: 'down', full: 1, acorn: 0 }), 3],
  [front({ eyes: 'open', full: 1, acorn: 2, tail: 1 }), 2],
  [front({ eyes: 'shut', full: 2 }), 1],
  [front({ eyes: 'wide', full: 2 }), 6],
  [front({ eyes: 'left', full: 2 }), 4],
  ...wag({ eyes: 'happy', full: 2 }, 3),
]
const own = () => ({
  // Sitting: a blink, a wag, and now and then a mouthful to enjoy.
  sit: [
    [front({ eyes: 'open' }), 14], [front({ eyes: 'shut' }), 1], [front({ eyes: 'open' }), 5],
    ...wag({ eyes: 'open' }, 3), [front({ eyes: 'open' }), 8], [front({ eyes: 'shut' }), 1],
    [front({ eyes: 'open', full: 1 }), 4], [front({ eyes: 'open', full: 2 }), 7], [front({ eyes: 'shut', full: 2 }), 1],
    ...wag({ eyes: 'happy', full: 2 }, 3), [front({ eyes: 'open', full: 1 }), 3], [front({ eyes: 'shut' }), 1],
  ],
  look: [[front({ eyes: 'left' }), 5], [front({ eyes: 'left', tail: 1 }), 3], [front({ eyes: 'open', full: 2 }), 5], ...wag({ eyes: 'open', full: 2 }, 2)],
  happy: [0, 1, 2, 3].map((i) => {
    const hop = [0, 3, 5, 3][i]
    return [front({ eyes: 'happy', dy: -hop, up: hop, arms: i > 0, tail: i % 2 ? 1 : -1, feet: i ? 'tuck' : 'down' }), i ? 1 : 2, (c) => { if (i) { const k = i === 2 ? 2 : 1; put(c, ART.spark, 1, 5 + k); put(c, ART.spark, 24, 3 + k) } }]
  }),
})
export const frames = moods({ eyeAt: [9, 17, 15], front, side, loaf, held, quirk, own, top: 8 })
