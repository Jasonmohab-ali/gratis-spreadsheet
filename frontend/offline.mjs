import { createHash } from 'node:crypto'
import {
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
  mkdirSync,
} from 'node:fs'
import { app } from './app/config.mjs'

const packs = 'out/offline-data'
rmSync(packs, { recursive: true, force: true })
const assets = readdirSync('out', { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile())
  .map((f) => f.parentPath.slice(3) + '/' + f.name)
  .filter((f) => !['/sw.js', '/404.html'].includes(f))
  .sort()
const worker = readFileSync('worker.js', 'utf8')
const digest = createHash('sha256').update(worker)
const files = []
const slices = {}
let buffers = [],
  size = 0,
  number = 0
function flush() {
  if (!size) return
  mkdirSync(packs, { recursive: true })
  const name = '/offline-data/' + number + '.bin'
  writeFileSync('out' + name, Buffer.concat(buffers))
  files.push(name)
  buffers = []
  size = 0
  number++
}
for (const name of assets) {
  const bytes = readFileSync('out' + name)
  digest.update(name).update(bytes)
  // Pack small language assets to avoid a separate network round trip for each glyph range.
  if (/^\/bewerken\/(fonts\/cjk|pdfjs\/cmaps)\/.*\.(?:bin|bcmap)$/.test(name)) {
    if (size + bytes.length > 4 * 1024 * 1024) flush()
    slices[name] = [number, size, size + bytes.length]
    buffers.push(bytes)
    size += bytes.length
  } else files.push(name)
}
flush()
const version = app.repo + '-' + digest.digest('hex').slice(0, 20)
writeFileSync(
  'out/sw.js',
  'const {version,prefix,files,slices}=' +
    JSON.stringify({ version, prefix: app.repo + '-', files, slices }) +
    ';\n' +
    worker,
)
