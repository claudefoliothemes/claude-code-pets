// Yuzu, a calm capybara with a yuzu on its head. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, PROPS } from './rig.mjs'

export const name = 'yuzu-capybara', label = 'Yuzu', kind = 'capybara'
export const description = 'Yuzu, an unbothered pixel capybara with a yuzu on its head that lives on top of your Claude Code message box. Yuzu types while Claude edits, looks things over while Claude reads, takes a hot bath between jobs, and naps when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'capybara', 'buddy', 'companion', 'pixel-art', 'cute', 'cozy']
export const palette = { ...PROPS, K: '#3d2618', O: '#c9935f', o: '#9c6a42', A: '#7c5233', P: '#f2a58c', F: '#ffb52e', f: '#e8912a', E: '#6dbb5a', T: '#b07a48', t: '#8a5a32', V: '#9adcf0', v: '#e4f7fc' }

const HEAD = [
  '.oo..........oo.',
  '.ooOOOOOOOOOOoo.',
  '.OOOOOOOOOOOOOO.',
  'OOOOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOO',
  'OOOOOOOOOOOOOOOO',
  'OPOoooooooooOOPO',
  'OOooKooooooKooOO',
  'OOooooooooooooOO',
  'OOooooKKKKooooOO',
  '.OOooooooooooOO.',
  '..OOOOOOOOOOOO..',
]
const FRUIT = ['..E..', '.FEF.', 'FFFFF', 'FFFFF', '.fff.']
function head(c, x, y, kind, fruit = [5, -5]) {
  if (fruit) put(c, FRUIT, x + fruit[0], y + fruit[1])
  put(c, HEAD, x, y)
  // Half-closed by nature.
  if (kind === 'open' || kind === 'left') {
    put(c, ['KKK', kind === 'left' ? 'WKK' : 'KWK'], x + 2, y + 4); put(c, ['KKK', kind === 'left' ? 'WKK' : 'KWK'], x + 11, y + 4)
  } else eyes(c, kind, x + 3, x + 11, y + 3)
}
const SIT = ['.OOOOOOOOOOOO.', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', '.AAAOOOOOOAAA.']
function front({ eyes: e, dy = 0, dx = 0, arms = false, up = 0, low = false, tail = 0 }) {
  const c = canvas()
  put(c, SIT, 7, 21 - up)
  if (arms) { put(c, ['AA', 'OO', 'OO'], 4, 20 - up); put(c, ['AA', 'OO', 'OO'], 22, 20 - up) }
  // The yuzu goes up on a hop and rolls off when something goes wrong.
  head(c, 6 + dx, 11 + dy, e, low ? null : [5, up ? -6 : tail ? -4 : -5])
  if (low) put(c, FRUIT, 0 + dx, 22)
  return c
}
function side(step) {
  const c = canvas(), bob = step % 2
  const far = [[10, 20], [12, 21], [10, 20], [9, 19]][step], near = [[13, 23], [12, 22], [13, 23], [15, 24]][step]
  for (const x of far) put(c, ['ooo', 'ooo', 'AAA'], x, 24)
  put(c, ['...OOOOOOOOO..', '.OOOOOOOOOOOO.', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'OOOOOOOOOOOOOO', 'ooooooooooooo.'], 12, 17 - bob)
  for (const x of near) put(c, ['OOO', 'OOO', 'AAA'], x, 24)
  head(c, 1, 11 - bob, 'open', [5, bob ? -4 : -5])
  return c
}
function loaf(breath) {
  const c = canvas()
  put(c, ['...OOOOOOOOO..', '.OOOOOOOOOOOO.', ...(breath ? ['OOOOOOOOOOOOOO'] : []), ...Array(6).fill('OOOOOOOOOOOOOO')], 12, breath ? 18 : 19)
  head(c, 1, 15, 'sleep', [5, -5])
  return c
}
function held(i) {
  const c = canvas()
  put(c, ['OOOOOOOOOOOO', 'OOOOOOOOOOOO', 'OOOOOOOOOOOO', 'OOOOOOOOOOOO', 'OOOOOOOOOOOO'], 8, 19)
  put(c, ['OOO', 'AAA'], i ? 8 : 9, 24); put(c, ['OOO', 'AAA'], i ? 17 : 16, 24)
  head(c, 6, 8, 'open', [5, i ? -4 : -5])
  return c
}
// A hot bath in a wooden tub, steam rising.
const TUB = ['vVVvVVVvVVVVvVVVvVVv', 'TTTTTTTTTTTTTTTTTTTT', 'TTTtTTTTtTTTTtTTTtTT', 'tttttttttttttttttttt', 'TTTtTTTTtTTTTtTTTtTT', '.TTTTTTTTTTTTTTTTTT.']
const quirk = () => [0, 1, 2, 1].map((k) => {
  const c = canvas()
  head(c, 6, 11, k === 1 ? 'shut' : 'sleep', [5, -5])
  return [c, 4, (o) => { put(o, TUB, 4, 21); put(o, ['.v', '.v', 'v.', 'v.'], 1, 13 - k); put(o, ['v.', 'v.', '.v', '.v'], 24, 11 + k) }]
})
export const frames = moods({ eyeAt: [9,17,14], front, side, loaf, held, quirk, top: 7, hop: [0, 1, 2, 1], paw: ['AA', 'OO'] })
