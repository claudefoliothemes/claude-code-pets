// node tools/pets/build.mjs [--out <folder>]: writes each pet as a plugin, <out>/<name>.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { W, H, rects } from './lib.mjs'
import { CUES, LINES } from './lines.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const at = process.argv.indexOf('--out')
const out = at > 0 ? resolve(process.argv[at + 1]) : resolve(here, '../..')
// Each with where on the box it starts, from 0 (left) to 1 (right), so two pets don't start as one.
export const PETS = [['cat', 1], ['dachshund', 0.55], ['capybara', 0.2], ['penguin', 0.8], ['axolotl', 0.38], ['slime', 0.9], ['crab', 0.65], ['bunny', 0.1], ['frog', 0.45], ['robot', 0.72], ['corgi', 0.3], ['cream-dachshund', 0.6], ['chipmunk', 0.5], ['golden-retriever', 0.25], ['rubber-duck', 0.85], ['black-cat', 0]]

for (const [file, home] of PETS) {
  const pet = await import('./' + file + '.mjs')
  const dir = join(out, pet.name)
  rmSync(join(dir, 'hooks'), { recursive: true, force: true })
  for (const d of ['.claude-plugin', 'hooks', 'types', 'tests']) mkdirSync(join(dir, d), { recursive: true })
  const fill = (text) => text.replaceAll('__NAME__', pet.name).replaceAll('__LABEL__', pet.label).replaceAll('__KIND__', pet.kind).replaceAll('__COMMAND__', pet.label.toLowerCase()).replaceAll('__HOME__', String(home))
  const copy = (from, to) => writeFileSync(join(dir, to), fill(readFileSync(join(here, 'engine', from), 'utf8')))
  copy('register.tsx', 'hooks/register.tsx')
  copy('pet.tsx', 'hooks/pet.tsx')
  copy('life.ts', 'hooks/life.ts')
  copy('bubble.ts', 'hooks/bubble.ts')
  copy('index.d.ts', 'types/index.d.ts')
  copy('pet.test.tsx', 'tests/pet.test.tsx')
  const acts = Object.keys(pet.frames)
  writeFileSync(join(dir, 'hooks/sprites.ts'), `// Generated from tools/pets/${file}.mjs: ${pet.label} the ${pet.kind}, drawn pixel by pixel.
export const W = ${W}
export const H = ${H}
export const HOME = ${home}
export type Act = ${acts.map((a) => `'${a}'`).join(' | ')}
// A frame as rows of letters, as rectangles ([x, y, width, height, letter]), and how many ticks it shows.
export type Frame = { rows: readonly string[]; rects: readonly (readonly [number, number, number, number, string])[]; ticks: number }
export const COLORS: Record<string, string> = ${JSON.stringify(pet.palette)}
export const FRAMES: Record<Act, readonly Frame[]> = ${JSON.stringify(Object.fromEntries(acts.map((a) => [a, pet.frames[a].map((f) => ({ rows: f.rows, rects: rects(f.rows), ticks: f.ticks }))])))}
`)
  const lines = LINES[pet.name]
  for (const cue of CUES) for (const line of lines[cue] ?? [undefined]) if (!line || line.length > 44 || /[^ -~]/.test(line)) throw new Error(`${pet.name} ${cue}: ${line}`)
  writeFileSync(join(dir, 'hooks/lines.ts'), `// Generated from tools/pets/lines.mjs: what ${pet.label} says, by occasion.
export type Cue = ${CUES.map((c) => `'${c}'`).join(' | ')}
export const LINES: Record<Cue, readonly string[]> = ${JSON.stringify(Object.fromEntries(CUES.map((c) => [c, lines[c]])), null, 2)}
`)
  writeFileSync(join(dir, 'hooks/hooks.json'), JSON.stringify({ modules: ['./register.tsx'] }) + '\n')
  writeFileSync(join(dir, '.claude-plugin/plugin.json'), JSON.stringify({
    name: pet.name, version: '0.1.0', description: pet.description,
    author: { name: 'ClaudeFolio', url: 'https://claudefolio.com' }, homepage: 'https://claudefolio.com/pets', license: 'MIT',
    keywords: pet.keywords, types: './types/index.d.ts',
  }, null, 2) + '\n')
  const icon = join(here, '../../previews/pets/icons', pet.name + '.png')
  if (existsSync(icon)) copyFileSync(icon, join(dir, '.claude-plugin/icon.png'))
  const command = pet.label.toLowerCase()
  writeFileSync(join(dir, 'README.md'), `# ${pet.label} the ${pet.kind}

${pet.description}

## Install

    /plugin install ${pet.name} --marketplace claudefoliothemes/claude-code-pets

${pet.label} stands on the message box in the Claude desktop app's Code tab, and in the terminal when Claude Code runs full screen. Needs a recent Claude Code (tested with 2.1.347); an older one shows nothing.

## Living with ${pet.label}

- Click to pet. Drag to carry, and let go to drop.
- \`/${command}\` says how ${pet.label} feels, how many turns you have finished together, and how often you have petted ${pet.label}.
- \`/${command} trick\` asks for a trick. \`nap\`, \`hide\`, and \`show\` do what they say.
- \`/${command} quiet\` turns the speech bubbles off, and \`/${command} talk\` turns them back on.
- ${pet.label} has moods. Finished work and pats cheer ${pet.label} up, errors in a row are sad, too much petting is annoying, and late nights are sleepy.
- ${pet.label} walks away from text it would cover, says nothing where a bubble would hide your chat, and holds still under Reduce Motion.

${pet.label} only watches when a turn starts and ends, which kind of tool is running, and whether it failed. What ${pet.label} says is picked from a short list in the code. It reads none of your files or messages, sends nothing anywhere, uses no tokens, and keeps two counts and one setting on your own computer.

Made by [ClaudeFolio](https://claudefolio.com/pets). MIT license. Original art. Not made by Anthropic.
`)
  console.log(pet.name)
}
