import { realpathSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, parse, resolve } from 'node:path'
import { createRequire } from 'node:module'

const naam = createRequire(import.meta.url)('./package.json').name.replace(/-mcp$/, '')
const gids = naam === 'open-source-nederland'
const args = process.argv.slice(2)
const paden = args.filter((arg) => !arg.startsWith('--'))
const alleenLezen = args.includes('--alleen-lezen')
const codex = args.includes('--codex')
if (
  args.some((arg) => arg.startsWith('--') && !['--codex', '--alleen-lezen'].includes(arg)) ||
  paden.length !== (gids ? 0 : 1) ||
  (gids && alleenLezen)
) {
  console.error(
    gids
      ? 'Gebruik node mcp/koppelen.mjs [--codex]'
      : 'Gebruik node mcp/koppelen.mjs [--codex] [--alleen-lezen] <werkmap>',
  )
  process.exit(1)
}
const env = {}
if (!gids) {
  const map = resolve(paden[0])
  if (
    map === parse(map).root ||
    map === homedir() ||
    !statSync(map, { throwIfNoEntry: false })?.isDirectory() ||
    realpathSync(map) !== map
  ) {
    console.error('Kies een aparte, bestaande werkmap zonder symbolische koppelingen.')
    process.exit(1)
  }
  env.KANTOOR_MAP = map
  if (alleenLezen) env.KANTOOR_ALLEEN_LEZEN = '1'
}
const script = join(import.meta.dirname, 'start.mjs')
const config = { command: process.execPath, args: [script], ...(!gids ? { env } : {}) }
if (codex) {
  const regels = [
    `[mcp_servers.${naam}]`,
    `command = ${JSON.stringify(config.command)}`,
    `args = ${JSON.stringify(config.args)}`,
  ]
  if (!gids) {
    regels.push('', `[mcp_servers.${naam}.env]`)
    for (const [sleutel, waarde] of Object.entries(env))
      regels.push(`${sleutel} = ${JSON.stringify(waarde)}`)
  }
  process.stdout.write(`${regels.join('\n')}\n`)
} else {
  process.stdout.write(`${JSON.stringify({ mcpServers: { [naam]: config } }, null, 2)}\n`)
}
