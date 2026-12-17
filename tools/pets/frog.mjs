// Lily, a round frog with a water lily on top. Our own character.
import { canvas, put } from './lib.mjs'
import { moods, eyes, PROPS } from './rig.mjs'

export const name = 'lily-frog', label = 'Lily', kind = 'frog'
export const description = 'Lily, a round pixel frog wearing a pink water lily that lives on top of your Claude Code message box. Lily types while Claude edits, looks closely while Claude reads, catches flies between jobs, and naps when you are away. Has moods, talks in speech bubbles, and can be petted and carried.'
export const keywords = ['pet', 'frog', 'buddy', 'companion', 'pixel-art', 'cute', 'pond']
export const palette = { ...PROPS, K: '#1f4a2e', O: '#8fd45f', o: '#62ab45', C: '#f2f8cf', A: '#62ab45', P: '#ffa48f', F: '#ff9ccb', f: '#ffd6ea', Q: '#ffd75e', T: '#ff6f7d', B: '#6b6f86' }

const HEAD = [
  '.OOOO......OOOO.',
  'OOOOOO....OOOOOO',
  'OCCCCOOOOOOCCCCO',
  'OCCCCOOOOOOCCCCO',
  'OCCCCOOOOOOCCCCO',
  'OOOOOOOOOOOOOOOO',
  'OPPOOOOOOOOOOPPO',
  'OOOOOOOOOOOOOOOO',
  '.OCCCCCCCCCCCCO.',
  '..OCCCCCCCCCCO..',
]
const FLOWER = ['f.F.f', 'FfQfF', '.FFF.']
function head(c, x, y, kind, gape = false) {
  put(c, HEAD, x, y)
  put(c, FLOWER, x + 5, y - 1)
  eyes(c, kind, x + 2, x + 12, y + 2)
  if (gape) put(c, ['KKKKKK', 'KTTTTK', '.KKKK.'], x + 5, y + 7)
  else if (kind === 'happy') put(c, ['K......K', '.KKKKKK.', '..TTTT..'], x + 4, y + 6)
  else if (kind === 'oops' || kind === 'sad' || kind === 'grumpy') put(c, ['.KKKKKK.', 'K......K'], x + 4, y + 7)
  else put(c, ['K......K', '.KKKKKK.'], x + 4, y + 7)
}
const SIT = ['.OOCCCCCCCCOO.', 'OOOCCCCCCCCOOO', 'OOOCCCCCCCCOOO', 'OOOOCCCCCCOOOO', 'OOoOOOOOOOOoOO', 'AAAA.AAAA.AAAA']
function front({ eyes: e, dy = 0, dx = 0, tail = 0, arms = false, up = 0, gape = false }) {
  const c = canvas()
  if (up) put(c, ['OO........OO', 'OO........OO', 'AA........AA'], 8, 26 - up)
  put(c, SIT, 7, 21 - up)
  if (arms) { put(c, ['A.A', 'OOO', '.OO'], 3, 18 - up); put(c, ['A.A', 'OOO', 'OO.'], 22, 18 - up) }
  head(c, 6 + dx, 11 + dy, e, gape)
  if (tail && !arms) put(c, ['.CCCC.', 'CCCCCC', '.CCCC.'], 11, 21) // the throat, breathing
  return c
}
function side(step) {
  const c = canvas(), up = [0, 3, 6, 3][step]
  if (up) { put(c, ['OOO..', '.OOOO', '...AA'], 20, 24 - up); put(c, ['.OO', 'AA.'], 9, 23 - up) } else put(c, ['OO', 'OO', 'AAA'], 10, 24)
  put(c, ['..OOOOOO.', '.OOOOOOOO', 'OOOOOOOOO', 'OOOOOOOOO', 'CCCCOOOO.', '.CCCOOO..'], 14, 20 - up)
  if (!up) put(c, ['.OOOOO', 'OOoooO', 'AAAAAA'], 18, 24)
  head(c, 2, 14 - up, 'open')
  return c
}
function loaf(breath) {
  const c = canvas()
  put(c, ['...OOOOOOO...', '.OOOOOOOOOOO.', ...(breath ? ['OOOOOOOOOOOOO'] : []), 'OOOOOOOOOOOOO', 'OOOOoooooOOOO', 'AAAOOOOOAAAAA'], 12, breath ? 21 : 22)
  head(c, 2, 17, 'sleep')
  return c
}
function held(i) {
  const c = canvas()
  put(c, ['OOCCCCCCOO', 'OOCCCCCCOO', 'OOCCCCCCOO', 'OOOCCCCOOO'], 9, 18)
  put(c, ['OO', 'OO', 'OO', 'OO', 'AA'], i ? 8 : 9, 21)
  put(c, ['OO', 'OO', 'OO', 'OO', 'AA'], i ? 18 : 17, 21)
  head(c, 6, 8, 'wide')
  return c
}
const fly = (c, x, y, f) => put(c, f ? ['W.W', '.B.'] : ['...', 'WBW'], x, y)
const TONGUE = ['TT......', 'TTTT....', '..TTT...', '....TTT.', '......TT']
const quirk = () => [
  [front({ eyes: 'open' }), 3, (c) => fly(c, 1, 5, 0)],
  [front({ eyes: 'left' }), 2, (c) => fly(c, 3, 8, 1)],
  [front({ eyes: 'left' }), 2, (c) => fly(c, 2, 4, 0)],
  [front({ eyes: 'left' }), 2, (c) => fly(c, 1, 8, 1)],
  [front({ eyes: 'left', gape: true }), 2, (c) => { put(c, TONGUE, 4, 14); fly(c, 2, 12, 0) }],
  [front({ eyes: 'shut' }), 3],
  [front({ eyes: 'happy', tail: 1 }), 6],
]
export const frames = moods({ eyeAt: [8,18,13], front, side, loaf, held, quirk, top: 10, zx: 18, hop: [0, 4, 6, 4] })
