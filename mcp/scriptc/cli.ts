import { closeSync, openSync, readSync, writeFileSync } from 'node:fs'
import { Buffer } from 'node:buffer'
import { omzetten } from './omzetten.ts'

const hulp =
  'kantoor-xlsx · Zet een CSV-tabel om naar een Excel-werkblad.\nGebruik kantoor-xlsx tabel.csv uitvoer.xlsx\nGebruik - voor standaardinvoer of standaarduitvoer. Bestaande bestanden blijven intact.'
const bron = process.argv[2]
const doel = process.argv[3]
if (bron === '--help' || bron === '-h') {
  process.stdout.write(`${hulp}\n`)
  process.exit(0)
}
if (
  process.argv.length !== 4 ||
  !bron ||
  !doel ||
  (doel !== '-' && !doel.toLowerCase().endsWith('.xlsx'))
) {
  console.error(hulp)
  process.exit(2)
}

function lees(pad: string): string {
  const invoer = Buffer.alloc(256 * 1024 + 1)
  const fd = pad === '-' ? 0 : openSync(pad, 'r')
  let lengte = 0
  try {
    while (lengte < invoer.length) {
      const n = readSync(fd, invoer, lengte, invoer.length - lengte, null)
      if (n === 0) break
      lengte += n
    }
  } finally {
    if (pad !== '-') closeSync(fd)
  }
  if (lengte === invoer.length) throw new Error('Gebruik maximaal 256 KiB aan tekst.')
  const tekst = invoer.toString('utf8', 0, lengte)
  if (tekst.includes('\ufffd')) throw new Error('Controleer de UTF-8-tekens van de invoer.')
  return tekst
}

try {
  const data = omzetten(lees(bron))
  if (doel === '-') writeFileSync(1, data)
  else {
    try {
      writeFileSync(doel, data, { flag: 'wx', mode: 0o600 })
    } catch {
      throw new Error('Opslaan mislukt. Kies een nieuwe naam in een schrijfbare map.')
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Omzetten mislukt. Controleer de invoer.')
  process.exit(1)
}
