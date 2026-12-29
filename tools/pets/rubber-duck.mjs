// Puddles, a rubber duck: glossy yellow, an orange bill, a tail that flicks, and a squeak. The duck
// you explain your code to. Always seen from the front, rocking along and sleeping too. A bath toy
// has no feet, so Puddles rocks and hops. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, ART, PROPS } from './rig.mjs'

export const name = 'puddles-rubber-duck', label = 'Puddles', kind = 'rubber duck'
export const description = 'Puddles, a pixel rubber duck with a glossy yellow coat, an orange bill, and a squeak, that lives on top of your Claude Code message box. Puddles is the rubber duck for your debugging: it listens while you explain the code, types while Claude edits, looks things over with a magnifying glass while Claude reads, squeaks and has a bright idea between jobs, and dozes off when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'duck', 'rubber-duck', 'rubber-duck-debugging', 'debugging', 'bird', 'buddy', 'companion', 'pixel-art', 'cute']
// O the yellow coat, o its shade underneath, w the edge of a wing, H the shine, B the bill and b
// its lower half, P the blush, E the eyes, A the wing tips on a keyboard.
export const palette = { ...PROPS, K: '#5a3708', E: '#1d1410', O: '#ffd83d', o: '#eeb31f', w: '#d9960f', H: '#fff3ad', A: '#ffd83d', B: '#ff8c1a', b: '#df6a0c', P: '#ff9f8a' }

// As tall as it is wide: a high shiny forehead, big eyes set low, and blush beside the bill.
const HEAD = [
  '....OOOOOO....',
  '..OOOOOOOOOO..',
  '.OOHHOOOOOOOO.',
  '.OHHOOOOOOOOO.',
  'OOHOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOO',
  'OPPOOOOOOOOPPO',
  'OPPOOOOOOOOPPO',
  '.OOOOOOOOOOOO.',
  '..OOOOOOOOOO..',
]
// Eyes three across and four down, each with a glint. For the lopsided ones, the right eye is the
// left turned over.
const EYES = {
  open: ['EEE', 'EWE', 'EEE', 'EEE'], left: ['EEE', 'WEE', 'EEE', 'EEE'], up: ['EWE', 'EEE', 'EEE', 'EEE'], down: ['...', 'EEE', 'EEE', 'EWE'],
  wide: ['EEE', 'WWE', 'WEE', 'EEE'], half: ['OOO', 'OOO', 'EEE', 'EEE'], shut: ['...', '...', 'EEE', '...'], sleep: ['...', '...', 'EEE', '...'],
  happy: ['...', '.E.', 'E.E', '...'], oops: ['...', 'E..', '.EE', 'E..'], sad: ['...', '..E', 'EEE', 'EWE'], grumpy: ['E..', 'EEE', 'EWE', 'EEE'],
}
// The bill is the mouth: shut, open for a quack, round for a surprise, small in sleep, and turned
// down at the corners when things go wrong.
const BILLS = {
  rest: ['..BB..', '.BBBB.', 'BBBBBB', '.bbbb.'], open: ['..BB..', '.BBBB.', 'BBBBBB', '.RRRR.', '.bbbb.'], oh: ['..BB..', '.BBBB.', '.BRRB.', '.bbbb.'],
  small: ['......', '..BB..', '.BBBB.', '.bbbb.'], frown: ['..BB..', '.BBBB.', '.BBBB.', 'bb..bb'],
}
const RESTING = { happy: 'open', sad: 'frown', grumpy: 'frown', oops: 'frown', half: 'small', sleep: 'small', wide: 'oh' }
// `tilt` cocks the head: the top slides one way and the chin the other.
function head(to, x, y, kind, { bill = null, tilt = 0 } = {}) {
  const c = tilt ? canvas() : to
  put(c, HEAD, x, y)
  put(c, EYES[kind], x + 2, y + 6)
  put(c, EYES[kind], x + 9, y + 6, { flip: ['oops', 'sad', 'grumpy'].includes(kind) })
  put(c, BILLS[bill ?? RESTING[kind] ?? 'rest'], x + 4, y + 8)
  if (tilt) c.forEach((row, j) => { const lean = j < y + 5 ? -tilt : j > y + 9 ? tilt : 0; row.forEach((ch, i) => { if (ch !== '.') put(to, [ch], i + lean, j) }) })
}
// The body, as [rows, left edge, top]: at rest, squeezed flat, and sprung up tall.
const BODIES = {
  rest: [['...OOOOOOOOOO...', '.OOOOOOOOOOOOOO.', 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOO', '.OOOOOOOOOOOOOO.', '..oooooooooooo..'], 6, 18],
  flat: [['..OOOOOOOOOOOOOO..', 'OOOOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOOOO', '.OOOOOOOOOOOOOOOO.', '..oooooooooooooo..'], 5, 20],
  tall: [['...OOOOOOOO...', '.OOOOOOOOOOOO.', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', '.OOOOOOOOOOOO.', '..oooooooooo..'], 7, 16],
}
// A wing folded against the side, a leaf shape edged in shade, one square of it past the body.
const WING = ['.www.', 'wOOOw', 'wOOOw', '.wOw.', '..w..']
// The same wing lifted, for a flap.
const WING_UP = ['OO...', 'OOO..', '.OOO.', '..OOw', '...w.']
// `squash` is -1 squeezed flat, 0 at rest, 1 sprung up tall. `tail` flicks the tail tip.
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0, low = false, bill = null, tilt = 0, squash = 0, rock = 0 }) {
  const c = canvas()
  const [rows, bx, by] = BODIES[squash < 0 ? 'flat' : squash > 0 ? 'tall' : 'rest']
  const right = bx + rows[0].length
  // The tail tip, up behind on one side.
  put(c, tail ? ['.O.', '.OO', 'OO.'] : ['..O', '.OO', 'OO.'], right - 1, by - (tail ? 2 : 1) - up)
  put(c, rows, bx, by - up)
  if (arms) { put(c, WING_UP, bx - 2, by - 1 - up); put(c, WING_UP, right - 3, by - 1 - up, { flip: true }) }
  else { put(c, WING, bx - 1, by + 2 - up + (rock < 0 ? 1 : 0)); put(c, WING, right - 4, by + 2 - up + (rock > 0 ? 1 : 0), { flip: true }) }
  // Rocking: the head goes to one side and leans that way, and the wing on that side dips.
  head(c, 7 + dx + rock, 6 + dy + (low ? 1 : 0) + squash * -2, e, { bill, tilt: tilt || -rock })
  return c
}
// Getting about: a rock to one side, a small hop, a rock to the other, a small hop.
const side = (step) => front([
  { eyes: 'open', rock: -1, tail: 1 },
  { eyes: 'open', up: 1, dy: -1 },
  { eyes: 'open', rock: 1 },
  { eyes: 'open', up: 1, dy: -1, tail: 1 },
][step])
// Asleep facing you: settled flat, head sunk into the body.
function loaf(breath) {
  const c = canvas()
  const [rows, bx, by] = BODIES.flat
  put(c, ['..O', '.OO', 'OO.'], bx + rows[0].length - 1, by)
  put(c, rows, bx, by)
  put(c, WING, bx - 1, by + 1); put(c, WING, bx + rows[0].length - 4, by + 1, { flip: true })
  head(c, 7, breath ? 11 : 12, 'sleep')
  return c
}
// Picked up: wings out, eyes wide, the tail flicking.
function held(i) {
  const c = canvas()
  const [rows, bx, by] = BODIES.tall
  put(c, i ? ['.O.', '.OO', 'OO.'] : ['..O', '.OO', 'OO.'], bx + rows[0].length - 1, by - (i ? 2 : 1))
  put(c, rows, bx, by)
  put(c, WING_UP, bx - 3, by + (i ? 0 : 1)); put(c, WING_UP, bx + rows[0].length - 2, by + (i ? 1 : 0), { flip: true })
  head(c, 7, 3, 'wide', { bill: i ? 'open' : 'oh' })
  return c
}
// Squeak marks beside the head, and the bright idea above it. Nothing here leaves the columns the
// pet stands in, so none of it can land on a speech bubble.
const squeak = (y) => (c) => { put(c, ['.W', 'W.', '.W'], 4, y); put(c, ['W.', '.W', 'W.'], 22, y) }
const BULB = ['.YYY.', 'YWYYY', 'YYYYY', '.YYY.', '.GGG.', '..g..']
const dots = (n) => (c) => { for (let k = 0; k < n; k++) put(c, ['WW', 'WW'], 17 + k * 3, 3 - k) }
const idea = (y, rays = false) => (c) => { put(c, BULB, 11, y); if (rays) { put(c, ['Y'], 8, y + 1); put(c, ['Y'], 18, y + 1); put(c, ['Y'], 9, y + 4); put(c, ['Y'], 17, y + 4) } }
// A squeeze and a squeak, twice. Then the duck goes quiet, head cocked, thinking it over, and the
// answer arrives. A trick runs 48 ticks and a move between jobs 40, so the last ticks only hold
// the pose: nothing happens twice.
const quirk = () => [
  [front({ eyes: 'open' }), 3],
  [front({ eyes: 'shut', squash: -1 }), 2],
  [front({ eyes: 'wide', squash: 1, bill: 'open', arms: true }), 2, squeak(7)],
  [front({ eyes: 'happy', bill: 'rest' }), 2, squeak(10)],
  [front({ eyes: 'shut', squash: -1 }), 1],
  [front({ eyes: 'wide', squash: 1, bill: 'open', arms: true, tail: 1 }), 2, squeak(7)],
  [front({ eyes: 'happy', bill: 'rest', tail: 1 }), 2, squeak(10)],
  [front({ eyes: 'up', tilt: 1 }), 3, dots(1)],
  [front({ eyes: 'up', tilt: 1 }), 3, dots(2)],
  [front({ eyes: 'up', tilt: 1, tail: 1 }), 3, dots(3)],
  [front({ eyes: 'shut', tilt: 1 }), 1],
  [front({ eyes: 'wide', dy: 1, bill: 'oh' }), 2, idea(0)],
  [front({ eyes: 'wide', bill: 'open', arms: true }), 4, idea(0, true)],
  [front({ eyes: 'happy', up: 2, dy: -1, arms: true, tail: 1 }), 2, idea(0, true)],
  [front({ eyes: 'happy' }), 2, idea(0)],
  [front({ eyes: 'happy', up: 2, dy: -1, arms: true }), 2, idea(0, true)],
  [front({ eyes: 'happy', tail: 1 }), 12, idea(0)],
]
const own = () => ({
  // Sitting: a blink, a tail flick, and now and then a bob, as if the water moved.
  sit: [
    [front({ eyes: 'open' }), 14], [front({ eyes: 'shut' }), 1], [front({ eyes: 'open' }), 5],
    [front({ eyes: 'open', tail: 1 }), 2], [front({ eyes: 'open' }), 2], [front({ eyes: 'open', tail: 1 }), 2], [front({ eyes: 'open' }), 8],
    [front({ eyes: 'open', dy: 1 }), 3], [front({ eyes: 'open' }), 6], [front({ eyes: 'shut' }), 1],
    [front({ eyes: 'happy', tail: 1 }), 3], [front({ eyes: 'open' }), 5],
  ],
  look: [[front({ eyes: 'left' }), 6], [front({ eyes: 'left', tail: 1 }), 3], [front({ eyes: 'open', tilt: 1 }), 6], [front({ eyes: 'open', tilt: 1, tail: 1 }), 3]],
  // Hops for joy, wings flapping.
  happy: [0, 1, 2, 3].map((i) => {
    const hop = [0, 2, 4, 2][i]
    return [front({ eyes: 'happy', dy: -hop, up: hop, arms: i % 2 === 1, tail: i % 2 }), i ? 1 : 2, (c) => { if (i) { const k = i === 2 ? 0 : 1; put(c, ART.spark, 4, 1 + k); put(c, ART.spark, 21, k) } }]
  }),
  // A start: straight up, then staring.
  shock: [[front({ eyes: 'wide', squash: 1, arms: true }), 2, (c) => put(c, ['YY', 'YY', 'YY', '..', 'YY'], 22, 2)], [front({ eyes: 'wide' }), 6, (c) => put(c, ['YY', 'YY', 'YY', '..', 'YY'], 22, 3)]],
  sleep: [0, 1].map((i) => [loaf(i), 10, (c) => { put(c, ART.z, 20, 10 - i); put(c, ART.zBig, 21, 3 - i) }]),
  // A cocked head for a question.
  curious: [0, 1].map((i) => [front({ eyes: 'up', tilt: 1, tail: i }), 6, (c) => put(c, ['YYY', '..Y', '.YY', '...', '.Y.'], 22, 1 + i)]),
  // Shades sit over shut eyes, so nothing peeks out above them.
  cool: [0, 1].map((i) => [front({ eyes: 'shut', tail: i }), 6, (c) => {
    put(c, ['DDDDDDDDDDDD', 'DWDD....DWDD', '.DD......DD.'], 8, 12)
    put(c, ART.spark, i ? 21 : 4, 3 - i * 2)
  }]),
})
export const frames = moods({ eyeAt: [9, 17, 13], front, side, loaf, held, quirk, own, top: 6, paw: ['OO', 'OO'] })
