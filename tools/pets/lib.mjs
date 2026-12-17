// Small pixel canvas for the pets: parts are drawn as rows of letters, a letter is a color of the
// pet's palette, "." is nothing. A frame is closed with a dark outline around everything on it, so
// a pet reads on a light app as well as on a dark one.
export const W = 28
export const H = 28

export const canvas = () => Array.from({ length: H }, () => Array(W).fill('.'))

export function put(c, rows, x, y, { flip = false } = {}) {
  rows.forEach((row, j) => {
    const letters = flip ? [...row].reverse() : [...row]
    letters.forEach((ch, i) => {
      const px = x + i, py = y + j
      if (ch !== '.' && px >= 0 && px < W && py >= 0 && py < H) c[py][px] = ch === '_' ? '.' : ch
    })
  })
  return c
}

export function outline(c, ink = 'K') {
  const filled = (x, y) => x >= 0 && x < W && y >= 0 && y < H && c[y][x] !== '.'
  const out = c.map((r) => [...r])
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (c[y][x] === '.' && (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1))) out[y][x] = ink
  return out
}

export const text = (c) => c.map((r) => r.join(''))

// The picture as few rectangles as a simple sweep finds: [x, y, width, height, letter].
export function rects(rows) {
  const used = rows.map((r) => [...r].map(() => false)), out = []
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const ch = rows[y][x]
      if (ch === '.' || used[y][x]) continue
      let w = 1
      while (x + w < W && rows[y][x + w] === ch && !used[y][x + w]) w++
      let h = 1
      while (y + h < H && [...Array(w).keys()].every((i) => rows[y + h][x + i] === ch && !used[y + h][x + i])) h++
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used[y + j][x + i] = true
      out.push([x, y, w, h, ch])
    }
  return out
}
