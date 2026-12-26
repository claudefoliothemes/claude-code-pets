// Waffles, a golden retriever puppy with soft floppy ears, a cream chest, a feathery tail that
// never stops, and a tennis ball. Always seen from the front, walking and sleeping too. Our own
// character.
import { canvas, put } from './lib.mjs'
import { moods, ART, PROPS } from './rig.mjs'

export const name = 'waffles-golden-retriever', label = 'Waffles', kind = 'golden retriever'
export const description = 'Waffles, a pixel golden retriever puppy with floppy ears and a feathery tail that never stops, that lives on top of your Claude Code message box. Waffles types while Claude edits, sniffs things out with a magnifying glass while Claude reads, fetches a tennis ball and drops it at your feet between jobs, and curls up when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'dog', 'golden-retriever', 'retriever', 'puppy', 'buddy', 'companion', 'pixel-art', 'cute']
// O the golden coat, o the darker ears and h the shade where an ear lies on the face, C the cream
// muzzle, chest and tail feathers, A the paws, N the nose, P the blush, B the collar, T and t the
// tennis ball.
export const palette = { ...PROPS, K: '#4a2c12', E: '#1d0f0a', O: '#f2b750', o: '#d08f30', h: '#b3741f', C: '#fff0cf', A: '#fff0cf', N: '#2a1a12', P: '#f7a48f', B: '#3f86d6', T: '#d7e84a', t: '#a3b82a' }

// The face without its ears: as tall as it is wide, a high golden forehead, eyes set low, and a
// cream muzzle under a dark nose.
const FACE = [
  '..OOOOOOOO..',
  '.OOOOOOOOOO.',
  '.OOOOOOOOOO.',
  '.OOOOOOOOOO.',
  'OOOOOOOOOOOO',
  'OOOOOOOOOOOO',
  'OOOOOOOOOOOO',
  'OOOOOOOOOOOO',
  'OOOOCCCCOOOO',
  'OOOOCNNCOOOO',
  'OPPCCNNCCPPO',
  'OOCCCCCCCCOO',
  '.OCCCCCCCCO.',
  '...CCCCCC...',
]
// The left ear, as [rows, across, down] from the head's corner; the right one is the same turned
// over. Hanging beside the face, hanging lower when things go wrong, lifting on a bounce, and
// thrown up and out, tip first, at the top of a jump.
const EARS = {
  hang: [['..oo', '.ooo', 'ooo.', 'ooh.', 'ooh.', 'ooh.', '.oo.', '.oo.', '..o.'], 0, 2],
  low: [['.oo.', 'ooh.', 'ooh.', 'ooh.', 'ooh.', 'ooh.', 'ooh.', '.oo.', '.o..'], 0, 4],
  bounce: [['..ooo', '.oooo', 'oooo.', 'oooh.', '.ooh.', '.oo..'], -1, 2],
  fly: [['.oo..', 'oooo.', 'ooooo', '.oooh', '...oh'], -2, 1],
  perk: [['.ooo', 'oooo', 'ooh.', 'ooh.', '.oo.', '.oo.', '..o.'], 0, 1],
}
// Eyes three across and four down, each with a glint. For the lopsided ones, the right eye is the
// left turned over.
const EYES = {
  open: ['EEE', 'EWE', 'EEE', 'EEE'], left: ['EEE', 'WEE', 'EEE', 'EEE'], up: ['EWE', 'EEE', 'EEE', 'EEE'], down: ['...', 'EEE', 'EEE', 'EWE'],
  wide: ['EEE', 'WWE', 'WEE', 'EEE'], half: ['OOO', 'OOO', 'EEE', 'EEE'], shut: ['...', '...', 'EEE', '...'], sleep: ['...', '...', 'EEE', '...'],
  happy: ['...', '.E.', 'E.E', '...'], oops: ['...', 'E..', '.EE', 'E..'], sad: ['...', '..E', 'EEE', 'EWE'], grumpy: ['E..', 'EEE', 'EWE', 'EEE'],
}
// A smile with the tongue out is how the face rests. Panting lets it hang, a wide grin shows all
// of it, and the tip sticks out at the side when there is work to think about.
const MOUTHS = {
  smile: ['K..K', '.KK.'], tongue: ['K..K', '.KK.', '.RR.'], pant: ['K..K', '.KK.', '.RR.', '.RR.'], grin: ['KKKK', 'KRRK', '.RR.'],
  frown: ['.KK.', 'K..K'], small: ['....', '.KK.'], oh: ['.KK.', '.KK.'], lick: ['K..K', '.KKR'],
}
const RESTING = { happy: 'grin', sad: 'frown', grumpy: 'frown', oops: 'frown', half: 'small', sleep: 'small', wide: 'oh', down: 'lick' }
// A tennis ball, bright with a pale seam.
const BALL = ['.TTTT.', 'TWTTTT', 'TTWWTt', 'TTTTWt', '.Tttt.']
// `tilt` cocks the head: one ear down, the other up, and the whole head leaning.
function head(to, x, y, kind, { ears = 'hang', mouth = null, tilt = false, ball = false } = {}) {
  const c = tilt ? canvas() : to
  put(c, FACE, x + 3, y)
  const ear = (which, flip) => { const [rows, dx, dy] = EARS[which]; put(c, rows, flip ? x + 18 - dx - rows[0].length : x + dx, y + dy, { flip }) }
  ear(tilt ? 'low' : ears, false)
  ear(tilt ? 'perk' : ears, true)
  put(c, EYES[kind], x + 4, y + 6)
  put(c, EYES[kind], x + 11, y + 6, { flip: ['oops', 'sad', 'grumpy'].includes(kind) })
  if (!ball) put(c, MOUTHS[mouth ?? RESTING[kind] ?? 'tongue'], x + 7, y + 11)
  // Cocked: the top of the head slides one way and the chin the other.
  if (tilt) c.forEach((row, j) => { const lean = j < y + 5 ? -1 : j > y + 10 ? 1 : 0; row.forEach((ch, i) => { if (ch !== '.') put(to, [ch], i + lean, j) }) })
}
// The tail is a plume, cream underneath. Four places in a sweep: up on the right (1), low on the
// right, where it rests (0), low on the left (-0.5), and up on the left (-1).
const TAIL_UP = ['....OO.', '....OOO', '....COO', '...CCOO', '..CCOO.', '.CCOOO.', 'OOOOO..', 'OOO....']
const TAIL_REST = ['.....OO', '....OOO', '..CCOOO', 'OCCOOO.', 'OOOO...']
function tailAt(c, tail, up) {
  const high = Math.abs(tail) === 1, left = tail < 0
  put(c, high ? TAIL_UP : TAIL_REST, left ? 3 : 18, (high ? 18 : 21) - up, { flip: left })
}
// One wag, there and back, passing low behind the body each way.
const SWEEP = [1, 0, -0.5, -1, -0.5, 0]
const BODY = ['..BBBYYBBB..', '.OOCCCCCCOO.', '.OOCCCCCCOO.', 'OOOOCCCCOOOO', 'OOOOCCCCOOOO']
// `feet`: both down, the left or right one lifted, or both tucked for a jump. A ball in the mouth
// is drawn afterward, with its own outline; here it only keeps the mouth from being drawn.
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0, low = false, ears = null, feet = 'down', mouth = null, tilt = false, ball = null }) {
  const c = canvas()
  tailAt(c, tail, up)
  put(c, BODY, 8, 21 - up)
  if (feet === 'tuck') put(c, ['.AA.OOOO.AA.'], 8, 26 - up)
  else {
    put(c, ['OAAO'], 8, (feet === 'left' ? 25 : 26) - up)
    put(c, ['OOOO'], 12, 26 - up)
    put(c, ['OAAO'], 16, (feet === 'right' ? 25 : 26) - up)
  }
  if (arms) { put(c, ['AA', 'OO', 'OO'], 6, 20 - up); put(c, ['AA', 'OO', 'OO'], 20, 20 - up) }
  head(c, 5 + dx, 7 + dy, e, { ears: ears ?? (low ? 'low' : 'hang'), mouth, tilt, ball: ball === 'mouth' })
  return c
}
// A ball somewhere on the canvas, or in the mouth. It never leaves the columns the pet stands in,
// so it cannot land on a speech bubble.
const ballAt = (x, y) => (c) => put(c, BALL, x, y)
const inMouth = (dx = 0, dy = 0) => ballAt(11 + dx, 18 + dy)
// Getting about: a bouncy trot toward you, ears lifting on each bounce. The tail sweeps across
// and back over two strides.
const trot = (n) => front({ eyes: 'open', tail: [1, 0, -0.5, -1, -1, -0.5, 0, 1][n], ...(n % 2 ? { feet: 'tuck', up: 2, dy: -2, ears: 'bounce' } : n % 4 ? { feet: 'right', dx: 1 } : { feet: 'left', dx: -1 }) })
const side = (step) => trot(step)
// Asleep facing you, chin on the floor between the front paws, the tail curled round.
function loaf(breath) {
  const c = canvas()
  put(c, ['....OOOOOOOOOO..', '..OOOOOOOOOOOOO.', '.OOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO'], 9, breath ? 19 : 20)
  put(c, ['..OOOO', '.OOCCC', 'OOCCC.', 'CCCC..'], 21, 23)
  head(c, 3, 13, 'sleep', { ears: 'low' })
  put(c, ['AAA'], 5, 26); put(c, ['AAA'], 16, 26)
  return c
}
// Picked up: legs dangling, eyes wide, and the tail still going: in under the body (-1), straight
// down (0), and out (1).
function held(i, sway = i ? 1 : -1) {
  const c = canvas()
  if (sway < 0) put(c, ['..OO', '.OOC', 'OOC.', 'OC..'], 17, 22)
  else if (sway > 0) put(c, ['OO..', 'OOC.', '.OOC', '..OC'], 18, 22)
  else put(c, ['OO.', 'OOC', '.OC', '.OC'], 18, 22)
  put(c, ['.BBBYYBBB.', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', '.OOCCCCOO.'], 9, 17)
  put(c, ['AA'], 8, 19); put(c, ['AA'], 18, 19)
  put(c, ['OO', 'AA'], i ? 9 : 10, 24)
  put(c, ['OO', 'AA'], i ? 17 : 16, 24)
  head(c, 5, 3, 'wide', { mouth: i ? 'tongue' : 'oh' })
  return c
}
// Whole wags. A quick one is a tick a place; an easy one rests two ticks at each end.
const wag = (pose, times, over, easy = false) => Array.from({ length: times * 6 }, (_, i) => [front({ ...pose, tail: SWEEP[i % 6] }), easy && i % 3 === 0 ? 2 : 1, over])
// Fetch. The ball drops in from above, bounces at the feet, and is caught on the way back up.
// Waffles carries it about, very pleased, then sets it down in front of you and waits, head
// cocked and tail going, for you to throw it. A trick runs 48 ticks and a move between jobs 40,
// so the last ten ticks only hold that pose: the ball is never thrown twice.
const quirk = () => {
  const down = ballAt(11, 22)
  return [
    [front({ eyes: 'up', mouth: 'oh' }), 2, ballAt(11, 0)],
    [front({ eyes: 'up', mouth: 'oh', tail: 1 }), 1, ballAt(11, 7)],
    [front({ eyes: 'down', mouth: 'smile', tail: 1, dy: 1 }), 2, down],
    [front({ eyes: 'up', tail: 0, feet: 'tuck', up: 3, dy: -3, ears: 'fly', mouth: 'grin' }), 2, ballAt(11, 0)],
    [front({ eyes: 'happy', ball: 'mouth', feet: 'tuck', up: 2, dy: -2, ears: 'bounce', tail: 0 }), 2, inMouth(0, -2)],
    ...[1, 0, -0.5, -1].map((tail, i) => [front({ eyes: 'happy', ball: 'mouth', tail, feet: i % 2 ? 'right' : 'left', dx: i % 2 ? 1 : -1 }), 2, inMouth(i % 2 ? 1 : -1)]),
    [front({ eyes: 'open', ball: 'mouth', tail: -0.5 }), 2, inMouth()],
    [front({ eyes: 'down', tail: 0, dy: 1, mouth: 'smile' }), 2, down],
    ...wag({ eyes: 'up', mouth: 'pant' }, 1, down, true),
    [front({ eyes: 'shut', tail: 1 }), 1, down],
    ...wag({ eyes: 'happy' }, 1, down),
    [front({ eyes: 'happy', tail: 1 }), 2, down],
    ...[[0, 1], [-0.5, 1], [-1, 2], [-0.5, 1], [0, 1], [1, 2], [0, 2]].map(([tail, ticks]) => [front({ eyes: 'open', tilt: true, tail }), ticks, down]),
  ]
}
const own = () => ({
  // Sitting: a blink, a pant, and a tail that cannot keep still for long.
  sit: [
    [front({ eyes: 'open' }), 12], [front({ eyes: 'shut' }), 1], [front({ eyes: 'open' }), 4],
    ...wag({ eyes: 'open' }, 2, undefined, true),
    [front({ eyes: 'open', mouth: 'pant' }), 3], [front({ eyes: 'open' }), 2], [front({ eyes: 'open', mouth: 'pant' }), 3], [front({ eyes: 'open' }), 6],
    [front({ eyes: 'shut' }), 1], ...wag({ eyes: 'happy' }, 2), [front({ eyes: 'open' }), 4],
  ],
  look: [[front({ eyes: 'left' }), 5], [front({ eyes: 'left', tail: 1 }), 3], [front({ eyes: 'open', tilt: true }), 6], ...wag({ eyes: 'open' }, 1, undefined, true)],
  walk: [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [trot(n), 1]),
  // Two jumps for joy, ears flying, the tail sweeping across on one and back on the next. The
  // sparks stay over the head, a square clear of the ears and of anything beside the pet.
  happy: [0, 1, 2, 3, 4, 5, 6, 7].map((n) => {
    const i = n % 4, hop = [0, 3, 4, 3][i]
    return [front({ eyes: 'happy', dy: -hop, up: hop, arms: i > 0, ears: ['hang', 'bounce', 'fly', 'bounce'][i], tail: [1, 0, -0.5, -1, -1, -0.5, 0, 1][n], feet: i ? 'tuck' : 'down' }), i ? 1 : 2, (c) => {
      if (i === 2) { put(c, ART.spark, 6, 0); put(c, ART.spark, 19, 0) } else if (i) { put(c, ART.spark, 5, 0); put(c, ART.spark, 20, 0) }
    }]
  }),
  love: SWEEP.map((tail, k) => [front({ eyes: 'happy', dy: k % 2, tail }), k % 3 ? 1 : 2, (c) => { put(c, ART.bigHeart, 11, k % 2 ? 0 : 1); put(c, ART.heart, 22, k % 2 ? 1 : 3) }]),
  held: [[held(0, -1), 2], [held(1, 0), 1], [held(1, 1), 2], [held(0, 0), 1]],
  // A cocked head for a question.
  curious: [0, 1].map((i) => [front({ eyes: 'up', tilt: true, dx: 1, tail: i, mouth: 'smile' }), 6, (c) => put(c, ['YYY', '..Y', '.YY', '...', '.Y.'], 22, 1 + i)]),
  // The eyes go to sleep before the tongue does.
  sleepy: [[front({ eyes: 'half' }), 8], [front({ eyes: 'shut', dy: 1, mouth: 'small', low: true }), 7, (c) => put(c, ART.z, 22, 5)], [front({ eyes: 'half', dy: 1 }), 3]],
  // Shades sit over shut eyes, so nothing peeks out above them.
  cool: [0, 1].map((i) => [front({ eyes: 'shut', tail: i }), 6, (c) => {
    put(c, ['DDDDDDDDDDDD', 'DWDD....DWDD', '.DD......DD.'], 8, 14)
    put(c, ART.spark, i ? 21 : 4, 4 - i * 2)
  }]),
})
export const frames = moods({ eyeAt: [9, 17, 14], front, side, loaf, held, quirk, own, top: 7 })
