import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Burst, Feeling, Mood } from '../types'
import type { PetProps } from './pet.js'

// A pet that lives on the top edge of the message box and follows what Claude is doing.
const NAME = '__LABEL__'
const now = atom({ plugin: '__NAME__', key: 'now' } as const, { mood: 'idle', burst: null, burstId: 0, count: 0 }, { shape: 'now-2' })
const isHidden = atom({ plugin: '__NAME__', key: 'isHidden' } as const, false)
const isQuiet = atom({ plugin: '__NAME__', key: 'isQuiet' } as const, false)
const feels = atom({ plugin: '__NAME__', key: 'feels' } as const, 'calm')

const FEELS: Record<Feeling, string> = {
  happy: 'happy', proud: 'proud of you both', calm: 'calm', bored: 'a little bored',
  down: 'a bit down, after all those errors', sleepy: 'sleepy', grumpy: 'grumpy, from too much petting',
}

const LOOKING = new Set(['Read', 'Grep', 'Glob', 'LS', 'WebFetch', 'WebSearch', 'ToolSearch', 'NotebookRead'])
const plural = (n: number, one: string, many: string) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`

// A turn this long gets a bigger cheer.
const LONG_MS = 3 * 60_000

export const register: Register = on => {
  let running = 0
  let wrong = 0 // failures in a row

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: '__COMMAND__',
      description: `${NAME} the __KIND__: how you two are doing, or trick, nap, quiet, talk, hide, show`,
      argumentHint: '[trick|nap|quiet|talk|hide|show]',
    })
    await update($, isHidden, () => false)
    const quiet = (await $.store.get('quiet')) === true
    const count = Number((await $.store.get('tasks')) ?? 0)
    await update($, isQuiet, () => quiet)
    await update($, now, v => ({ ...v, count }))

    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      running = 0
      await update($, now, v => ({ ...v, mood: 'think' as const }))
    }

    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    running += 1
    await update($, now, v => ({ ...v, mood: LOOKING.has(e.tool) ? ('read' as const) : ('type' as const) }))
    const ran = await next(e)
    running = Math.max(0, running - 1)
    const isWrong = ran.isError === true
    wrong = isWrong ? wrong + 1 : 0
    const burst: Burst = wrong === 3 ? 'sad' : 'oops'
    await update($, now, v => ({
      ...v,
      mood: running === 0 && v.mood !== 'idle' ? ('think' as Mood) : v.mood,
      burst: isWrong ? burst : v.burst,
      burstId: isWrong ? v.burstId + 1 : v.burstId,
    }))

    return ran
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      const burst: Burst | null =
        e.reason === 'aborted' ? null : e.reason !== 'answer' ? 'oops' : e.durationMs > LONG_MS ? 'big' : 'happy'
      const isDone = burst === 'happy' || burst === 'big'
      const count = Number((await $.store.get('tasks')) ?? 0) + (isDone ? 1 : 0)
      wrong = 0
      if (isDone) await $.store.set('tasks', count)
      await update($, now, v => ({ mood: 'idle' as const, burst, burstId: burst ? v.burstId + 1 : v.burstId, count }))
    }

    return next(e)
  })

  on('ui.message', async ($, e, next) => {
    const data = e.data as { petted?: number; feels?: Feeling } | null
    if (data?.petted) await $.store.set('pets', Number((await $.store.get('pets')) ?? 0) + 1)
    const feeling = data?.feels
    if (feeling !== undefined && feeling in FEELS) await update($, feels, () => feeling)

    return next(e)
  })

  on('command.run', { command: '__COMMAND__' }, async ($, e) => {
    const want = e.args.trim().toLowerCase()
    const say = (text: string) => ({ text, isTextDisplayOnly: true as const })

    if (want === 'hide') {
      await update($, isHidden, () => true)
      return say(`${NAME} is out of sight. /__COMMAND__ show brings ${NAME} back.`)
    }
    if (want === 'show') {
      await update($, isHidden, () => false)
      return say(`${NAME} is back.`)
    }
    if (want === 'nap') {
      await update($, now, v => ({ ...v, burst: 'sleep' as const, burstId: v.burstId + 1 }))
      return say(`${NAME} curls up for a nap.`)
    }
    if (want === 'trick') {
      await update($, now, v => ({ ...v, burst: 'trick' as const, burstId: v.burstId + 1 }))
      return say(`Watch ${NAME}.`)
    }
    if (want === 'quiet' || want === 'talk') {
      const quiet = want === 'quiet'
      await $.store.set('quiet', quiet)
      await update($, isQuiet, () => quiet)
      return say(quiet ? `${NAME} will keep quiet. /__COMMAND__ talk undoes that.` : `${NAME} has a lot to say.`)
    }
    const tasks = Number((await $.store.get('tasks')) ?? 0)
    const pets = Number((await $.store.get('pets')) ?? 0)
    return say(
      `${NAME} feels ${FEELS[await read($, feels)]} right now. ${NAME} has seen you through ${plural(tasks, 'finished turn', 'finished turns')} and been petted ${plural(pets, 'time', 'times')}. ` +
        `Click ${NAME} to pet, drag to carry. /__COMMAND__ trick, nap, quiet, talk, hide, or show.`,
    )
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const isTerminal = e.surface === 'terminal'
    const height = isTerminal ? 14 : 6
    const width = Math.min(e.props.floatColumns - 2, isTerminal ? 84 : 66)
    if (width < (isTerminal ? 28 : 11) || e.props.floatRows < (isTerminal ? 11 : 4) || (await read($, isHidden))) return next(e)
    if (e.surface !== 'terminal' && e.surface !== 'desktop') return next(e)

    const { Box, Client } = $.ui.resolve(e)
    const props: PetProps = { isTerminal, isQuiet: await read($, isQuiet), ...(await read($, now)) }

    return (
      <Box width={0} height={0}>
        <Box position="absolute" anchor="above" right={0} width={width} height={Math.min(height, e.props.floatRows)}>
          <Client key="pet" module="./pet.tsx" props={props} width="100%" height="100%" />
        </Box>
      </Box>
    )
  })
}
