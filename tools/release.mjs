// Publishes each pet as a zip on a GitHub release and points the marketplace at it, so GitHub's
// download counts show how often each pet is installed. Run from the repo root:
//   node tools/release.mjs            build dist/<pet>-<version>.zip
//   node tools/release.mjs --publish  also create the release, upload new zips, point the marketplace
// --publish needs GITHUB_TOKEN (environment or a gitignored .env) with Contents read/write. An
// uploaded zip is never replaced: that would reset its count. Bump the pet's version instead.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { crc32, deflateRawSync } from 'node:zlib'

const REPO = 'claudefoliothemes/claude-code-pets', TAG = 'v0.1.0', MARKETPLACE = '.claude-plugin/marketplace.json'
const publish = process.argv.includes('--publish')

// What a pet needs when it is installed. Tests stay out of the zip.
const filesOf = (dir) => {
  const out = []
  const walk = (d) => { for (const n of readdirSync(d).sort()) { const p = join(d, n); statSync(p).isDirectory() ? walk(p) : out.push(relative(dir, p).split('\\').join('/')) } }
  for (const top of ['.claude-plugin', 'hooks', 'types']) walk(join(dir, top))
  return [...out.filter((f) => !f.startsWith('.claude-plugin/types/')), 'README.md']
}
// A zip with a fixed timestamp, so the same files always make the same zip.
const zip = (dir, names) => {
  const locals = [], centrals = [], date = ((2026 - 1980) << 9) | (1 << 5) | 1
  let offset = 0
  for (const name of names) {
    const data = readFileSync(join(dir, name)), packed = deflateRawSync(data, { level: 9 }), n = Buffer.from(name), crc = crc32(data)
    const l = Buffer.alloc(30)
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(20, 4); l.writeUInt16LE(0x0800, 6); l.writeUInt16LE(8, 8); l.writeUInt16LE(date, 12)
    l.writeUInt32LE(crc, 14); l.writeUInt32LE(packed.length, 18); l.writeUInt32LE(data.length, 22); l.writeUInt16LE(n.length, 26)
    const c = Buffer.alloc(46)
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(8, 10); c.writeUInt16LE(date, 14)
    c.writeUInt32LE(crc, 16); c.writeUInt32LE(packed.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(n.length, 28); c.writeUInt32LE(offset, 42)
    locals.push(l, n, packed); centrals.push(c, n); offset += 30 + n.length + packed.length
  }
  const cd = Buffer.concat(centrals), end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(names.length, 8); end.writeUInt16LE(names.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16)
  return Buffer.concat([...locals, cd, end])
}

const marketplace = JSON.parse(readFileSync(MARKETPLACE, 'utf8'))
mkdirSync('dist', { recursive: true })
const built = marketplace.plugins.map(({ name }) => {
  const dir = join('pets', name), { version } = JSON.parse(readFileSync(join(dir, '.claude-plugin/plugin.json'), 'utf8'))
  const file = `${name}-${version}.zip`, data = zip(dir, filesOf(dir))
  writeFileSync(join('dist', file), data)
  return { name, file, data, sha256: createHash('sha256').update(data).digest('hex') }
})
for (const b of built) console.log(b.file, b.data.length, 'bytes')
if (!publish) process.exit(0)

const token = process.env.GITHUB_TOKEN ?? (existsSync('.env') ? readFileSync('.env', 'utf8').match(/^GITHUB_TOKEN=["']?([^"'\r\n]+)/m)?.[1] : undefined)
if (!token) throw new Error('GITHUB_TOKEN is not set (environment or .env)')
const gh = async (url, init = {}) => {
  const res = await fetch(url.startsWith('https:') ? url : `https://api.github.com${url}`, { ...init, headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'claudefolio-pet-release', ...init.headers } })
  if (!res.ok && res.status !== 404) throw new Error(`${init.method ?? 'GET'} ${url}: ${res.status} ${await res.text()}`)
  return res.status === 404 ? null : res.json()
}
const release = (await gh(`/repos/${REPO}/releases/tags/${TAG}`)) ?? (await gh(`/repos/${REPO}/releases`, { method: 'POST', body: JSON.stringify({ tag_name: TAG, target_commitish: 'main', name: 'Pets 0.1.0', body: "The pet zips Claude Code installs from. Each zip's download count shows how often that pet is installed." }) }))
const there = new Map(release.assets.map((a) => [a.name, a]))
for (const b of built) {
  const asset = there.get(b.file)
  if (asset) { if (asset.digest && asset.digest !== `sha256:${b.sha256}`) throw new Error(`${b.file} is already published with different contents: bump its version`); continue }
  await gh(`https://uploads.github.com/repos/${REPO}/releases/${release.id}/assets?name=${encodeURIComponent(b.file)}`, { method: 'POST', headers: { 'Content-Type': 'application/zip' }, body: b.data })
  console.log('uploaded', b.file)
}
for (const p of marketplace.plugins) { const b = built.find((x) => x.name === p.name); p.source = { source: 'archive', url: `https://github.com/${REPO}/releases/download/${TAG}/${b.file}`, sha256: b.sha256 } }
writeFileSync(MARKETPLACE, JSON.stringify(marketplace, null, 2) + '\n')
console.log('marketplace points at', TAG)
