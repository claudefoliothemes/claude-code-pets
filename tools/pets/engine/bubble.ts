// Where a speech bubble goes and how its words break. Everything here counts in cells of the surface.
export type Shape = { x: number; y: number; columns: number; rows: number }
export type Bubble = { left: number; top: number; width: number; height: number; lines: string[]; isRight: boolean }

const WIDEST = 24

export function wrap(text: string, width: number): string[] {
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const line = lines.at(-1)
    if (line !== undefined && line.length + 1 + word.length <= width) lines[lines.length - 1] = `${line} ${word}`
    else lines.push(word)
  }
  return lines
}

// Beside the pet's head, on the side with more room. If it would cover something written there it
// tries the other side, and failing that there is no bubble: what a pet says is never worth hiding
// an answer for.
export function place(text: string, pet: { left: number; right: number; head: number }, region: { columns: number; rows: number }, beneath: readonly Shape[]): Bubble | null {
  const rooms = [
    { isRight: false, room: pet.left - 1 },
    { isRight: true, room: region.columns - pet.right - 1 },
  ].sort((a, b) => b.room - a.room)

  for (const { isRight, room } of rooms) {
    const words = Math.min(WIDEST, Math.floor(room) - 2)
    if (words < 9) continue
    const lines = wrap(text, words)
    const width = Math.max(...lines.map((line) => line.length)) + 2
    if (lines.length > 3 || width > words + 2) continue
    const height = lines.length
    // Its middle is at the pet's mouth, without leaving the region.
    const top = Math.max(0.2, Math.min(region.rows - height - 0.6, pet.head - height / 2))
    const left = isRight ? pet.right + 1 : pet.left - 1 - width
    const isCovering = beneath.some((b) => b.x < left + width && b.x + b.columns > left && b.y < top + height && b.y + b.rows > top)
    if (!isCovering) return { left, top, width, height, lines, isRight }
  }
  return null
}
