// Gumdrop, a mint slime with a leaf sprout. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, mouth, PROPS } from './rig.mjs'

export const name = 'gumdrop-slime', label = 'Gumdrop', kind = 'slime'
export const description = 'Gumdrop, a bouncy mint pixel slime with a sprout on top that lives on top of your Claude Code message box. Gumdrop types while Claude edits, squints through a magnifying glass while Claude reads, splits in two between jobs, and melts into a puddle to nap when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'slime', 'buddy', 'companion', 'pixel-art', 'cute', 'game']
export const palette = { ...PROPS, K: '#14513f', O: '#6fe3b4', o: '#45c294', C: '#b4f8dc', A: '#b4f8dc', P: '#ff9fb5', E: '#4f9e4a', e: '#8fd45f' }

// A dome of any width and height: light at the top left, darker at the foot.
function blob(c, cx, foot, w, h, flat = 2.4) {
  for (let y = 0; y < h; y++) {
    const t = (h - 1 - y) / (h - 1 || 1) // 0 at the foot, 1 at the top
    const r = Math.max(Math.round((w / 2) * Math.sqrt(1 - Math.pow(t, flat))), 2)
    for (let x = -r; x < r; x++) {
      let ch = 'O'
      if (y >= h - 2) ch = 'o'
      else if (x < -r * 0.35 && x > -r + 1 && t > 0.62 && t < 0.92) ch = 'C'
      put(c, [ch], cx + x, foot - h + 1 + y)
    }
  }
}
function slime(c, cx, foot, w, h, e, sway = 0) {
  put(c, sway ? ['.ee.', 'eeE.', '.E..', '.E..'] : ['.ee.', '.Eee', '..E.', '..E.'], cx - 2, foot - h - 2)
  blob(c, cx, foot, w, h)
  const y = foot - Math.round(h * 0.62)
  eyes(c, e, cx - 5, cx + 3, y)
  put(c, ['PP'], cx - 8, y + 3)
  put(c, ['PP'], cx + 6, y + 3)
  if (e === 'happy') put(c, ['KKKK', '.RR.'], cx - 2, y + 3)
  else if (e === 'wide' || e === 'oops') put(c, ['KK', 'KK'], cx - 1, y + 3)
  else mouth(c, e, cx - 2, y + 3)
}
function front({ eyes: e, dy = 0, dx = 0, tail = 0, up = 0 }) {
  const c = canvas()
  if (up) {
    slime(c, 14, 26 - up, 18, 16, e)
    put(c, ['OO', 'oO'], 3, 16 - up)
    put(c, ['OO', 'Oo'], 23, 16 - up)
  } else slime(c, 14 + dx, 26, tail || dy ? 21 : 20, tail || dy ? 13 : 14, e, tail)
  return c
}
// No legs: it gathers itself and hops.
function side(step) {
  const c = canvas(), [w, h, up] = [[22, 12, 0], [17, 16, 2], [18, 15, 4], [20, 14, 1]][step]
  slime(c, 13, 26 - up, w, h, 'left', step % 2)
  return c
}
function loaf(breath) {
  const c = canvas()
  put(c, ['.ee.', 'eeE.', '.E..'], 12, 17 - breath)
  blob(c, 14, 26, 26, breath ? 8 : 7, 3)
  eyes(c, 'sleep', 8, 17, 21)
  put(c, ['KK'], 13, 24)
  put(c, ['PP'], 5, 24)
  put(c, ['PP'], 21, 24)
  return c
}
function held(i) {
  const c = canvas()
  put(c, ['OOOO', 'OOOO', 'OOOOO', '.OOOO', '.oOOo', '.oo', '.o'], i ? 12 : 11, 20)
  put(c, ['o'], 18, i ? 22 : 21)
  slime(c, 14, 20, 16, 14, 'wide', i)
  return c
}
// It splits into two, they look at each other, and it is one again.
function small(c, cx, e) {
  blob(c, cx, 26, 12, 10)
  eyes(c, e, cx - 3, cx + 1, 20)
  put(c, ['KK'], cx - 1, 23)
}
const two = (a, b) => { const c = canvas(); small(c, 7, a); small(c, 21, b); return c }
const wide = () => { const c = canvas(); slime(c, 14, 26, 25, 11, 'shut'); return c }
const quirk = () => [[front({ eyes: 'shut', tail: 1 }), 2], [wide(), 2], [two('open', 'open'), 5], [two('happy', 'left'), 5], [two('open', 'happy'), 5], [two('happy', 'happy'), 5], [wide(), 2], [front({ eyes: 'happy' }), 6]]
export const frames = moods({ eyeAt: [9,17,17], front, side, loaf, held, quirk, top: 11, paw: ['OO', 'oo'] })
