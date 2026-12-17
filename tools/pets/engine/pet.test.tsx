import { expect, test } from 'claude-code/testing'

import { place, wrap } from '../hooks/bubble.js'
import { born, feeling, point, step, type World } from '../hooks/life.js'
import { LINES, type Cue } from '../hooks/lines.js'
import { FRAMES } from '../hooks/sprites.js'

const WORLD: World = { mood: 'idle', burst: null, burstId: 0, count: 3, room: 180, busy: [], calm: false, isQuiet: false, hour: 14 }

const PROMPT = {
  plugin: '__NAME__',
  component: 'BesidePrompt',
  requestId: 'prompt',
  props: { maxColumns: 20, floatRows: 30, floatColumns: 100, isWorking: false, view: {} },
} as const

test('the pet stands beside the prompt, moves, and is petted, in the app and in a terminal', async ($, on) => {
  const saved: Record<string, unknown> = {}
  on('store.get', (_, e) => ({ value: saved[e.key] }) as never)
  on('store.set', (_, e) => {
    saved[e.key] = e.value
    return { value: undefined } as never
  })

  for (const surface of ['desktop', 'terminal'] as const) {
    const ui = await $.ui.mount({ ...PROMPT, surface })
    const region = surface === 'desktop' ? { columns: 66, rows: 6 } : { columns: 84, rows: 14 }
    await ui.resize(region)
    await ui.advance(500)
    expect((await ui.findAll({ type: surface === 'desktop' ? 'Box' : 'Text', in: 'pet' })).length > 20).toBe(true)

    // It starts at a spot of its own; a click on it is a pat.
    const x = surface === 'desktop' ? (Math.round(155 * __HOME__) + 14) * 0.36 : Math.round(56 * __HOME__) + 14
    const y = surface === 'desktop' ? region.rows - 1.5 : region.rows - 5
    const at = { x: Math.floor(x), y: Math.floor(y), fine: { x, y } }
    const before = Number(saved.pets ?? 0)
    await ui.pointer({ type: 'down', ...at, button: 'left' })
    await ui.pointer({ type: 'up', ...at, button: 'left' })
    expect(Number(saved.pets)).toBe(before + 1)

    // Ten minutes alone, with text under it part of the time.
    await ui.advance(60_000)
    await ui.setBeneath([{ x: 10, y: 0, columns: region.columns - 10, rows: region.rows - 1, kind: 'conversation' }])
    await ui.advance(240_000)
    expect((await ui.findAll({ type: surface === 'desktop' ? 'Box' : 'Text', in: 'pet' })).length > 20).toBe(true)
    await ui.unmount()
  }
})

test('it passes where there is no room, and on a phone', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })
  const ui = await $.ui.mount({ ...PROMPT, props: { ...PROMPT.props, floatColumns: 8 }, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /engine/ }))?.text).toBe('engine')
  await ui.unmount()
})

test('a turn, its tools, and its end all pass through untouched', async ($, on) => {
  on('turn.start', (_, e) => ({ turnId: e.turnId }) as never)
  on('tool.call', () => ({ result: {}, isError: true, text: 'no' }) as never)
  on('store.get', () => ({ value: 1 }) as never)
  on('store.set', () => ({ value: undefined }) as never)
  on('command.register', () => ({ value: { command: 'x' } }) as never)
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ran = await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(ran.isError).toBe(true)
  const said = await $.command.run({ command: '__COMMAND__', args: '' } as never)
  expect(/__LABEL__ feels calm/.test(said.text ?? '')).toBe(true)
})

test('moods follow what happens, and fade', () => {
  const pet = born(0, 5)
  step(pet, WORLD)
  expect(pet.say !== null && LINES.hello.includes(pet.say.text)).toBe(true)

  // Three errors in a row, twice over, is a bad afternoon.
  for (const burstId of [1, 2]) for (let i = 0; i < 60; i++) step(pet, { ...WORLD, mood: 'type', burst: 'sad', burstId })
  expect(feeling(pet, 14)).toBe('down')
  // Pats help.
  for (let k = 0; k < 14; k++) {
    point(pet, 'down', pet.x + 14, 8)
    point(pet, 'up', pet.x + 14, 8)
    for (let i = 0; i < 90; i++) step(pet, { ...WORLD, burst: 'sad', burstId: 2 })
  }
  expect(feeling(pet, 14)).toBe('proud')
  // Ten in a row do not.
  for (let k = 0; k < 10 && feeling(pet, 14) !== 'grumpy'; k++) {
    point(pet, 'down', pet.x + 14, 8)
    point(pet, 'up', pet.x + 14, 8)
    step(pet, { ...WORLD, burst: 'sad', burstId: 2 })
  }
  expect(feeling(pet, 14)).toBe('grumpy')
  expect(pet.act).toBe('grumpy')
})

test('a day with it: every act has a picture, and it talks now and then, never when told not to', () => {
  for (const isQuiet of [false, true]) {
    const pet = born(0, 11)
    const acts = new Set<string>()
    let said = 0
    let wasTalking = false
    let burstId = 0
    for (let i = 0; i < 60 * 60 * 8; i++) {
      const minute = Math.floor(i / 480)
      const isBusy = minute % 10 < 2
      if (i % 4800 === 960) burstId++
      step(pet, { ...WORLD, isQuiet, mood: isBusy ? 'type' : 'idle', burst: 'happy', burstId, count: burstId, hour: (14 + Math.floor(minute / 6)) % 24 })
      expect(FRAMES[pet.act][pet.frame] !== undefined).toBe(true)
      acts.add(pet.act)
      if (pet.say && !wasTalking) said++
      wasTalking = pet.say !== null
    }
    expect(acts.size >= 8).toBe(true)
    expect(isQuiet ? said === 0 : said > 4 && said < 60).toBe(true)
  }
})

test('a bubble fits beside the pet, and never covers the chat', () => {
  const region = { columns: 66, rows: 6 }
  const pet = { left: 50, right: 58, head: 4 }
  for (const cue of Object.keys(LINES) as Cue[]) {
    for (const line of LINES[cue]) {
      const bubble = place(line.replace('{n}', '1,200'), pet, region, [])
      expect(bubble !== null && bubble.left >= 0 && bubble.left + bubble.width < pet.left && bubble.lines.length <= 3).toBe(true)
      expect(place(line, pet, region, [{ x: 0, y: 0, columns: 66, rows: 6 }])).toBe(null)
    }
  }
  expect(wrap('one two three', 7).join('|')).toBe('one two|three')
})
