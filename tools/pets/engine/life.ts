// What the pet does, feels, and says from one tick (125 ms) to the next. Plain numbers in, plain
// numbers out: no drawing and no clock of its own, so a test or the preview can run it.
import type { Burst, Feeling, Mood } from '../types'
import { LINES, type Cue } from './lines.js'
import { FRAMES, HOME, W, type Act } from './sprites.js'

// A strip of the row the pet stands in that something is drawn on, in the pet's pixels.
export type Busy = { from: number; to: number }
export type World = {
  mood: Mood
  burst: Burst | null
  burstId: number
  count: number // turns finished together
  room: number
  busy: readonly Busy[]
  calm: boolean // the person asked for less motion
  isQuiet: boolean // no speech bubbles
  hour: number
}

export type Pet = {
  x: number // left edge of the picture
  lift: number // how far it is off the ground
  isFacingRight: boolean
  act: Act
  frame: number
  frameLeft: number
  actLeft: number // ticks before it picks something else to do, where that applies
  goal: number | null // where it is walking to
  mood: Mood
  moodFor: number // ticks this mood has lasted
  burstId: number
  idleFor: number
  busyFor: number
  coveredFor: number
  grab: { x: number; y: number; isDragged: boolean } | null
  droppedFrom: number
  pointerX: number | null
  seed: number
  joy: number // -10 to 10: good and bad moments, which fade
  pats: number // recent ones, which fade too
  grumpyFor: number
  beat: number
  reaction: 'love' | 'poke' | null // what a click set off, for the next tick
  say: { text: string; left: number } | null
  silentFor: number
  lastLine: string
  isNew: boolean
}

const SECOND = 8
const SLEEPY = 90 * SECOND
const BORED = 45 * SECOND
const BODY_FROM = 4
const BODY_TO = 24

export const born = (burstId: number, seed: number): Pet => ({
  x: Number.NaN, lift: 0, isFacingRight: false, act: 'sit', frame: 0, frameLeft: FRAMES.sit[0]!.ticks, actLeft: 30,
  goal: null, mood: 'idle', moodFor: 0, burstId, idleFor: 0, busyFor: 0, coveredFor: 0, grab: null, droppedFrom: 0,
  pointerX: null, seed, joy: 2, pats: 0, grumpyFor: 0, beat: 0, reaction: null, say: null, silentFor: 0, lastLine: '', isNew: true,
})

function roll(pet: Pet): number {
  pet.seed = (Math.imul(pet.seed, 1103515245) + 12345) & 0x7fffffff
  return pet.seed / 0x7fffffff
}

function begin(pet: Pet, act: Act, ticks = 0): void {
  if (pet.act !== act) {
    pet.act = act
    pet.frame = 0
    pet.frameLeft = FRAMES[act][0]!.ticks
  }
  pet.actLeft = ticks
  if (act !== 'walk') pet.goal = null
}

const cheer = (pet: Pet, by: number) => { pet.joy = Math.max(-10, Math.min(10, pet.joy + by)) }

// Says a line for the occasion, or lets it pass. Small talk waits for a quiet minute.
export function speak(pet: Pet, world: World, cue: Cue, chance = 1, isSmallTalk = false): void {
  if (world.isQuiet || pet.say || (isSmallTalk && pet.silentFor < 70 * SECOND) || roll(pet) > chance) return
  const lines = LINES[cue].filter((line) => line !== pet.lastLine)
  const line = lines[Math.floor(roll(pet) * lines.length)] ?? LINES[cue][0]!
  const text = line.replace('{n}', world.count.toLocaleString('en-US'))
  pet.lastLine = line
  pet.say = { text, left: 24 + text.length }
  pet.silentFor = 0
}

export function feeling(pet: Pet, hour: number): Feeling {
  if (pet.grumpyFor > 0) return 'grumpy'
  if (pet.joy <= -4) return 'down'
  if ((hour >= 23 || hour < 5) && pet.joy < 8) return 'sleepy'
  if (pet.joy >= 7) return 'proud'
  if (pet.idleFor > BORED) return 'bored'
  return pet.joy >= 3 ? 'happy' : 'calm'
}

const last = (world: World) => Math.max(0, world.room - W)
const isCovered = (x: number, world: World) => world.busy.some((b) => b.from < x + BODY_TO && b.to > x + BODY_FROM)

// The nearest place to stand where the pet hides nothing, if there is one.
export function clearSpot(x: number, world: World): number | null {
  for (let d = 0; d <= last(world); d += 2) {
    for (const at of [x + d, x - d]) if (at >= 0 && at <= last(world) && !isCovered(at, world)) return at
  }
  return null
}

function walkTo(pet: Pet, x: number): void {
  if (Math.abs(x - pet.x) < 2) return
  begin(pet, 'walk')
  pet.goal = x
  pet.isFacingRight = x > pet.x
}

// How each feeling shows when there is nothing to do, and what the pet might say about it.
const SHOWS: Record<Feeling, { acts: readonly Act[]; cue: Cue; chance: number }> = {
  happy: { acts: ['hum', 'curious'], cue: 'idle', chance: 0.4 },
  proud: { acts: ['cool', 'hum'], cue: 'idle', chance: 0.3 },
  calm: { acts: ['curious', 'look'], cue: 'idle', chance: 0.3 },
  bored: { acts: ['bored', 'curious'], cue: 'bored', chance: 0.6 },
  down: { acts: ['sad', 'bored'], cue: 'sad', chance: 0.3 },
  sleepy: { acts: ['sleepy'], cue: 'sleepy', chance: 0.6 },
  grumpy: { acts: ['grumpy'], cue: 'poke', chance: 0 },
}

function idle(pet: Pet, world: World): void {
  if (pet.idleFor > SLEEPY) {
    if (pet.act !== 'sleep') speak(pet, world, 'nap', 0.6)
    return begin(pet, 'sleep', 30 * SECOND)
  }
  const pick = roll(pet)
  if (pick < 0.36) {
    const { acts, cue, chance } = SHOWS[feeling(pet, world.hour)]
    speak(pet, world, cue, chance, true)
    return begin(pet, acts[Math.floor(roll(pet) * acts.length)]!, 30)
  }
  if (pick < 0.62) {
    const to = clearSpot(Math.round(roll(pet) * last(world)), world)
    if (to !== null && Math.abs(to - pet.x) > 12) return walkTo(pet, to)
  }
  if (pick < 0.78) return begin(pet, 'quirk', 40)
  if (pick < 0.88) return begin(pet, 'look', 19)
  begin(pet, 'sit', 39 + Math.floor(roll(pet) * 40))
}

const isMilestone = (n: number) => n === 10 || n === 25 || n === 50 || (n > 0 && n % 100 === 0)

function react(pet: Pet, world: World, burst: Burst): void {
  switch (burst) {
    case 'happy':
      cheer(pet, 1)
      if (isMilestone(world.count)) {
        speak(pet, world, 'count')
        return begin(pet, 'cool', 44)
      }
      speak(pet, world, 'done', 0.6)
      return begin(pet, 'happy', 25)
    case 'big':
      cheer(pet, 3)
      speak(pet, world, 'big')
      return begin(pet, 'cool', 44)
    case 'oops':
      cheer(pet, -1)
      speak(pet, world, 'oops', 0.6)
      return begin(pet, 'oops', 18)
    case 'sad':
      cheer(pet, -3)
      speak(pet, world, 'sad')
      return begin(pet, 'sad', 44)
    case 'sleep':
      pet.idleFor = SLEEPY + 1
      speak(pet, world, 'nap')
      return begin(pet, 'sleep', 30 * SECOND)
    case 'trick':
      pet.idleFor = 0
      return begin(pet, 'quirk', 48)
  }
}

// Moments that play out before anything else is looked at.
const MOMENTS = new Set<Act>(['happy', 'oops', 'love', 'shock', 'sad', 'cool', 'grumpy'])

export function step(pet: Pet, world: World): void {
  if (Number.isNaN(pet.x)) pet.x = Math.round(last(world) * HOME)
  pet.x = Math.min(Math.max(pet.x, 0), last(world))

  // time passing
  pet.beat++
  pet.silentFor++
  if (pet.say && --pet.say.left <= 0) pet.say = null
  if (pet.grumpyFor > 0) pet.grumpyFor--
  if (pet.beat % (5 * SECOND) === 0 && pet.pats > 0) pet.pats--
  if (pet.beat % (90 * SECOND) === 0) pet.joy -= Math.sign(pet.joy)

  // the picture
  if (--pet.frameLeft <= 0) {
    pet.frame = (pet.frame + 1) % FRAMES[pet.act].length
    pet.frameLeft = FRAMES[pet.act][pet.frame]!.ticks
  }

  // in somebody's hand, or falling out of it
  if (pet.grab?.isDragged) {
    pet.droppedFrom = pet.lift
    return begin(pet, 'held')
  }
  if (pet.lift > 0) {
    pet.lift = Math.max(0, pet.lift - 5)
    if (pet.lift > 0) return
    if (pet.droppedFrom > 9) {
      speak(pet, world, 'drop')
      return begin(pet, 'shock', 10)
    }
    return begin(pet, 'sit', 12)
  }
  if (pet.act === 'held') begin(pet, 'sit', 12)

  pet.moodFor++
  pet.actLeft--
  pet.idleFor = world.mood === 'idle' ? pet.idleFor + 1 : 0
  pet.busyFor = world.mood === 'idle' ? 0 : pet.busyFor + 1

  if (pet.isNew) {
    pet.isNew = false
    speak(pet, world, 'hello')
    if (world.mood === 'idle') return begin(pet, 'hum', 32)
  }
  if (pet.reaction) {
    const isPoked = pet.reaction === 'poke'
    pet.reaction = null
    pet.say = null
    pet.idleFor = 0
    cheer(pet, isPoked ? -2 : 1)
    if (isPoked) pet.grumpyFor = 20 * SECOND
    speak(pet, world, isPoked ? 'poke' : 'love', isPoked ? 1 : 0.8)
    return begin(pet, isPoked ? 'grumpy' : 'love', isPoked ? 32 : 18)
  }
  if (world.burst !== null && world.burstId !== pet.burstId) {
    pet.burstId = world.burstId
    if (world.burst !== 'sleep') pet.say = null
    return react(pet, world, world.burst)
  }
  if (MOMENTS.has(pet.act) && pet.actLeft > 0) return

  // out of the way of what is written there
  pet.coveredFor = isCovered(pet.x, world) ? pet.coveredFor + 1 : 0
  if (!world.calm && pet.coveredFor > SECOND && pet.act !== 'walk') {
    const to = clearSpot(pet.x, world)
    pet.coveredFor = 0
    if (to !== null) return walkTo(pet, to)
  }

  if (pet.act === 'walk') {
    const goal = pet.goal ?? pet.x
    const left = goal - pet.x
    if (Math.abs(left) > 1.5 && goal <= last(world)) {
      pet.x += Math.sign(left) * 1.5
      return
    }
    begin(pet, 'sit', 16)
  }

  // Short calls come and go: a look at the laptop lasts a second and a half at least.
  if (world.mood !== pet.mood && (pet.moodFor > 12 || world.mood === 'idle' || pet.mood === 'idle')) {
    const wasIdle = pet.mood === 'idle'
    pet.mood = world.mood
    pet.moodFor = 0
    if (wasIdle) {
      if (pet.act === 'sleep') {
        speak(pet, world, 'wake')
        return begin(pet, 'shock', 10)
      }
      speak(pet, world, 'start', 0.35)
    }
  }
  if (pet.mood !== 'idle') {
    if (pet.busyFor % (80 * SECOND) === 60 * SECOND) speak(pet, world, 'busy', 0.7, true)
    return begin(pet, pet.mood, 8)
  }

  if (world.calm) return begin(pet, pet.idleFor > SLEEPY ? 'sleep' : 'sit', 40)
  if (pet.act === 'think' || pet.act === 'type' || pet.act === 'read' || pet.actLeft <= 0) return idle(pet, world)

  // It watches a pointer that comes near.
  if (pet.pointerX !== null && (pet.act === 'sit' || pet.act === 'look' || pet.act === 'bored')) {
    const side = pet.pointerX - (pet.x + W / 2)
    if (Math.abs(side) > 8) {
      pet.isFacingRight = side > 0
      if (pet.act !== 'look') begin(pet, 'look', 19)
    }
  }
}

// The pointer, in the pet's pixels, y counted up from the ground. True when the pet was petted.
export function point(pet: Pet, kind: 'down' | 'move' | 'up' | 'enter' | 'leave', x: number, y: number): boolean {
  const isOn = x >= pet.x + BODY_FROM && x <= pet.x + BODY_TO && y >= pet.lift - 1 && y <= pet.lift + 20
  if (kind === 'down' && isOn) {
    pet.grab = { x: x - pet.x, y: y - pet.lift, isDragged: false }
  } else if (kind === 'move') {
    pet.pointerX = x
    if (pet.grab) {
      if (Math.hypot(x - pet.grab.x - pet.x, y - pet.grab.y - pet.lift) > 2) pet.grab.isDragged = true
      if (pet.grab.isDragged) {
        pet.x = x - pet.grab.x
        pet.lift = Math.max(0, y - pet.grab.y)
      }
    }
  } else if (kind === 'leave') {
    pet.pointerX = null
  } else if (kind === 'up' && pet.grab) {
    const wasPetted = !pet.grab.isDragged
    pet.grab = null
    if (wasPetted) {
      // Seven pats in a few seconds is too many for anybody.
      pet.pats++
      pet.reaction = pet.pats > 6 ? 'poke' : 'love'
      if (pet.pats > 6) pet.pats = 2
    }
    return wasPetted
  }
  return false
}
