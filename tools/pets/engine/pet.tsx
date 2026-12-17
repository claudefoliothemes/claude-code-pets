// The drawing: the pet's pixels as small boxes in the app, as half blocks in a terminal, and beside
// it what it has to say.
import type { ClientModule } from 'claude-code'

import type { Burst, Feeling, Mood } from '../types'
import { place } from './bubble.js'
import { born, feeling, point, step, type Pet as Animal, type World } from './life.js'
import { COLORS, FRAMES, H, W } from './sprites.js'

export type PetProps = { isTerminal: boolean; mood: Mood; burst: Burst | null; burstId: number; count: number; isQuiet: boolean }
type State = { pet: Animal; props: PetProps; drawn: string; feels: Feeling | null; hour: number; count: number }

const TICK = 125
// One pixel of the pet in cells of the surface.
const APP = { x: 0.36, y: 0.16 }
const TERMINAL = { x: 1, y: 0.5 }
// The bubble keeps its own paper and ink, so it reads on any theme.
const PAPER = '#fffaf0'
const INK = '#33302b'

const hourNow = () => new Date().getHours()

const Pet: ClientModule<PetProps, State> = (props, surface) => {
  const { Box, Text } = surface.elements
  const size = props.isTerminal ? TERMINAL : APP
  const { columns, rows } = surface
  // The pet's sides and its mouth, for the bubble.
  const outlineOf = (pet: Animal) => ({ left: (pet.x + 3) * size.x, right: (pet.x + 25) * size.x, head: surface.rows - (pet.lift + 12) * size.y })

  if (surface.state === undefined) {
    const state: State = { pet: born(props.burstId, 1 + Math.floor(Math.random() * 1e9)), props, drawn: '', feels: null, hour: hourNow(), count: 0 }
    let beat = 0

    surface.every(TICK, () => {
      const now = surface.state ?? state
      const { pet } = now
      beat++
      // Half speed while the window is in the background.
      if (surface.columns === 0 || (!surface.isWindowFocused && beat % 2)) return
      if (beat % 480 === 0) now.hour = hourNow()
      const top = surface.rows / size.y - 18
      const world: World = {
        mood: now.props.mood, burst: now.props.burst, burstId: now.props.burstId, count: now.props.count,
        room: Math.floor(surface.columns / size.x), calm: surface.isMotionReduced, isQuiet: now.props.isQuiet, hour: now.hour,
        busy: surface.beneath.filter((b) => (b.y + b.rows) / size.y > top + 1).map((b) => ({ from: b.x / size.x, to: (b.x + b.columns) / size.x })),
      }
      step(pet, world)
      // No room to say it without covering something: it keeps the thought to itself.
      if (pet.say && (now.props.isQuiet || !place(pet.say.text, outlineOf(pet), surface, surface.beneath))) pet.say = null

      const feels = feeling(pet, now.hour)
      if (feels !== now.feels) {
        now.feels = feels
        surface.post({ feels })
      }
      const drawn = `${pet.act} ${pet.frame} ${pet.x} ${pet.lift} ${pet.isFacingRight} ${pet.say?.text ?? ''}`
      if (drawn !== now.drawn) surface.setState({ ...now, drawn, count: now.count + 1 })
    })
    surface.onPointer((e) => {
      const now = surface.state ?? state
      const x = (e.fine?.x ?? e.x + 0.5) / size.x
      const y = (surface.rows - (e.fine?.y ?? e.y + 0.5)) / size.y
      if (point(now.pet, e.type, x, y)) surface.post({ petted: 1, feels: now.feels ?? 'calm' })
    })
    surface.setState(state)
    return <Box width="100%" height="100%" />
  }

  const { pet } = surface.state
  surface.state.props = props
  if (columns === 0 || Number.isNaN(pet.x)) return <Box width="100%" height="100%" />

  const frame = FRAMES[pet.act][surface.isMotionReduced ? 0 : pet.frame] ?? FRAMES[pet.act][0]!
  const flip = pet.isFacingRight
  const bubble = pet.say ? place(pet.say.text, outlineOf(pet), surface, surface.beneath) : null

  if (props.isTerminal) {
    const left = Math.round(pet.x)
    const top = rows - H / 2 - Math.round(pet.lift / 2)
    const lines = []
    for (let r = 0; r < H / 2; r++) {
      const upper = frame.rows[2 * r]!
      const lower = frame.rows[2 * r + 1]!
      const at = (row: string, i: number) => COLORS[row[flip ? W - 1 - i : i]!]
      let i = 0
      while (i < W) {
        if (!at(upper, i) && !at(lower, i)) { i++; continue }
        const from = i
        const runs: { glyph: string; color: string | undefined; back: string | undefined }[] = []
        for (; i < W && (at(upper, i) || at(lower, i)); i++) {
          const up = at(upper, i)
          const down = at(lower, i)
          const next = up ? { glyph: '▀', color: up, back: down } : { glyph: '▄', color: down, back: undefined }
          const prev = runs.at(-1)
          if (prev && prev.glyph[0] === next.glyph && prev.color === next.color && prev.back === next.back) prev.glyph += next.glyph
          else runs.push(next)
        }
        if (top + r >= 0)
          lines.push(
            <Box position="absolute" left={left + from} top={top + r} height={1} width={i - from}>
              {runs.map((run) => <Text color={run.color} backgroundColor={run.back}>{run.glyph}</Text>)}
            </Box>,
          )
      }
    }
    return (
      <Box width={columns} height={rows}>
        {lines}
        {bubble && bubble.lines.map((line, i) => (
          <Box position="absolute" left={Math.round(bubble.left)} top={Math.round(bubble.top) + i} width={bubble.width} height={1}>
            <Text color={INK} backgroundColor={PAPER}>{` ${line} `.padEnd(bubble.width)}</Text>
          </Box>
        ))}
        {bubble && (
          <Box position="absolute" left={bubble.isRight ? Math.round(bubble.left) - 1 : Math.round(bubble.left) + bubble.width} top={Math.round(bubble.top + (bubble.height - 1) / 2)} width={1} height={1}>
            <Text color={PAPER}>{bubble.isRight ? '◂' : '▸'}</Text>
          </Box>
        )}
      </Box>
    )
  }

  // Each box reaches a little under its neighbors to the right and below, or a hairline of what is
  // behind the pet would show between them.
  const ground = rows / size.y - H - pet.lift
  const pixels = frame.rects.map(([x, y, wide, tall, color]) => (
    <Box
      position="absolute"
      left={(pet.x + (flip ? W - x - wide : x)) * size.x}
      top={(ground + y) * size.y}
      width={(wide + 0.12) * size.x}
      height={(tall + 0.12) * size.y}
      backgroundColor={COLORS[color]!}
    />
  ))
  if (!bubble) return <Box width={columns} height={rows}>{pixels}</Box>

  // A pixel bubble: an ink shape with its corners cut, the same a pixel smaller in paper, and a tail.
  const { x: px, y: py } = size
  const slab = (grow: number, color: string) => {
    const left = bubble.left - grow * px
    const top = bubble.top - grow * py
    const width = bubble.width + 2 * grow * px
    const height = bubble.height + 2 * grow * py
    return [
      <Box position="absolute" left={left + px} top={top} width={width - 2 * px} height={height} backgroundColor={color} />,
      <Box position="absolute" left={left} top={top + py} width={width} height={height - 2 * py} backgroundColor={color} />,
    ]
  }
  const middle = bubble.top + bubble.height / 2
  const edge = bubble.isRight ? bubble.left - 2 * px : bubble.left + bubble.width + px
  const tip = bubble.isRight ? edge - px : edge + px
  return (
    <Box width={columns} height={rows}>
      {pixels}
      {slab(2, INK)}
      <Box position="absolute" left={edge} top={middle - 1.5 * py} width={px * 1.1} height={3 * py} backgroundColor={INK} />
      <Box position="absolute" left={tip} top={middle - 0.5 * py} width={px * 1.1} height={py * 1.1} backgroundColor={INK} />
      {slab(1, PAPER)}
      <Box position="absolute" left={edge} top={middle - 0.5 * py} width={px * 1.1} height={py * 1.1} backgroundColor={PAPER} />
      {bubble.lines.map((line, i) => (
        <Box position="absolute" left={bubble.left + 1} top={bubble.top + i} width={bubble.width} height={1}>
          <Text color={INK}>{line}</Text>
        </Box>
      ))}
    </Box>
  )
}

export default Pet
