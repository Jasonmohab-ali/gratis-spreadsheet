import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const map = import.meta.dirname
const { name } = JSON.parse(readFileSync(join(map, 'package.json'), 'utf8'))
const compiler = join(map, 'node_modules', 'scriptc', 'launcher.mjs')
const uitvoer = join(map, 'dist', name + (process.platform === 'win32' ? '.exe' : ''))
mkdirSync(join(map, 'dist'), { recursive: true })
const resultaat = spawnSync(
  process.execPath,
  [compiler, 'build', 'cli.ts', '--tier', 'static-only', '--node-islands', 'off', '-o', uitvoer],
  { cwd: map, stdio: 'inherit' },
)
if (resultaat.error) throw resultaat.error
process.exitCode = resultaat.status ?? 1
if (resultaat.status === 0) {
  const modules = join(map, 'node_modules', '@scriptc')
  const platform = readdirSync(modules).find((naam) =>
    naam.startsWith(`cli-${process.platform}-${process.arch}`),
  )
  if (!platform) throw new Error('Kan de licentie van de scriptc-runtime niet vinden.')
  const runtime = join(modules, platform, 'dist', 'lib', 'runtime-sources')
  const teksten = [
    'scriptc 0.6.0 · https://github.com/vercel-labs/scriptc',
    readFileSync(join(runtime, 'LICENSE'), 'utf8'),
  ]
  for (const onderdeel of readdirSync(join(runtime, 'vendor'), { withFileTypes: true })
    .filter((item) => item.isDirectory())
    .map((item) => item.name)
    .sort()) {
    const pad = join(runtime, 'vendor', onderdeel)
    for (const bestand of readdirSync(pad)
      .filter((f) => /^(LICENSE|COPYING|NOTICE)/.test(f))
      .sort()) {
      teksten.push(`${onderdeel}/${bestand}\n${readFileSync(join(pad, bestand), 'utf8')}`)
    }
  }
  writeFileSync(join(map, 'dist', 'SCRIPTC-LICENTIES.txt'), teksten.join('\n\n'))
}
