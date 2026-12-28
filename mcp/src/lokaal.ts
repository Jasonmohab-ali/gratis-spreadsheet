import { constants, realpathSync } from 'node:fs'
import { lstat, open, opendir, realpath, unlink } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join, parse, resolve } from 'node:path'
import { Worker } from 'node:worker_threads'
import { z } from 'zod'
import { extensie } from './formaat'

const script = realpathSync(process.argv[1])
const server = basename(script) === 'stdio.js' ? dirname(dirname(script)) : dirname(script)
const limiet = 24 * 1024 * 1024
class Melding extends Error {}

function geldig(naam: string) {
  return (
    naam.length > extensie.length + 1 &&
    Buffer.byteLength(naam) <= 235 &&
    !/^[. ]|[<>:"/\\|?*\p{Cc}]|[\u202A-\u202E\u2066-\u2069]/u.test(naam) &&
    !/^(?:con|nul|prn|aux|com[0-9]|lpt[0-9])\./i.test(naam) &&
    naam.toLowerCase().endsWith(`.${extensie}`)
  )
}
export const bestand = z
  .string()
  .max(235)
  .refine(geldig, 'Gebruik één zichtbare bestandsnaam met de juiste extensie.')
  .describe(`Bestandsnaam met .${extensie} in de gekozen map, zonder mappad.`)
export const uitvoer = bestand.describe(
  `Nieuwe naam met .${extensie}. Bestaande bestanden blijven intact.`,
)
export const tekst = z
  .string()
  .max(16000)
  .refine(
    (value) => ![...value].some((ch) => ch < ' ' && !['\t', '\n', '\r'].includes(ch)),
    'Gebruik gewone tekst.',
  )
export const vanaf = z.number().int().min(1).max(1000000).default(1)

async function map() {
  const raw = process.env.KANTOOR_MAP
  if (!raw || !isAbsolute(raw))
    throw new Melding('Stel KANTOOR_MAP in op een bestaande aparte map met een absoluut pad.')
  const root = await realpath(raw).catch(() => null)
  if (
    !root ||
    root === parse(root).root ||
    root === homedir() ||
    root !== resolve(raw) ||
    !(await lstat(root)).isDirectory()
  )
    throw new Melding(
      'Kies een bestaande eigen werkmap zonder symbolische koppelingen. Gebruik geen hoofdmap of thuismap.',
    )
  return root
}
function pad(root: string, naam: string) {
  if (!geldig(naam))
    throw new Melding(`Ongeldige bestandsnaam. Gebruik een losse naam met .${extensie}.`)
  return join(root, naam)
}

async function lijst(root: string) {
  const bestanden = []
  const dir = await opendir(root)
  for await (const entry of dir) {
    if (!entry.isFile() || !geldig(entry.name)) continue
    const info = await lstat(pad(root, entry.name)).catch(() => null)
    if (info?.isFile() && info.nlink === 1) bestanden.push({ naam: entry.name, bytes: info.size })
    if (bestanden.length > 200) break
  }
  return {
    bestanden: bestanden.slice(0, 200).sort((a, b) => a.naam.localeCompare(b.naam, 'nl')),
    meer: bestanden.length > 200,
  }
}

async function lees(root: string, naam: string, resterend: number) {
  const bron = pad(root, naam)
  const info = await lstat(bron).catch(() => null)
  if (!info?.isFile() || info.nlink !== 1)
    throw new Melding('Bestand ontbreekt of is geen gewoon bestand in de gekozen map.')
  const file = await open(
    bron,
    constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0),
  )
  try {
    const stat = await file.stat()
    if (!stat.isFile() || stat.dev !== info.dev || stat.ino !== info.ino || stat.nlink !== 1)
      throw new Melding('Het bestand is tijdens het openen gewijzigd.')
    if (!stat.size || stat.size > resterend)
      throw new Melding('Gebruik niet-lege bestanden van samen maximaal 24 MiB.')
    const bytes = new Uint8Array(stat.size)
    let pos = 0
    while (pos < bytes.length) {
      const { bytesRead } = await file.read(bytes, pos, bytes.length - pos, pos)
      if (!bytesRead) throw new Melding('Het bestand is gewijzigd. Probeer het opnieuw.')
      pos += bytesRead
    }
    return bytes
  } finally {
    await file.close()
  }
}

async function bewaar(root: string, naam: string, data: Uint8Array) {
  if (!data?.byteLength || data.byteLength > limiet)
    throw new Melding('De uitvoer is leeg of groter dan 24 MiB.')
  const nieuw = pad(root, naam)
  const file = await open(nieuw, 'wx', 0o600).catch((err: NodeJS.ErrnoException) => {
    if (err.code === 'EEXIST') throw new Melding('De uitvoernaam bestaat al. Kies een andere naam.')
    throw err
  })
  try {
    await file.writeFile(data)
    await file.sync()
  } catch (err) {
    const eigen = await file.stat()
    const huidige = await lstat(nieuw).catch(() => null)
    if (huidige?.ino === eigen.ino && huidige.dev === eigen.dev) await unlink(nieuw)
    throw err
  } finally {
    await file.close()
  }
}

type Resultaat = { gegevens: Record<string, unknown>; data?: Uint8Array; fout?: string }
function verwerk(taak: string, parameters: unknown, bronnen: Uint8Array[]): Promise<Resultaat> {
  return new Promise((ok, fout) => {
    // Elke bewerking heeft een eigen tijdslimiet en krijgt alleen de gekozen invoer.
    const worker = new Worker(join(server, 'bewerken.mjs'), {
      workerData: { taak, parameters, bronnen },
      env: {},
      stdout: true,
      stderr: true,
      resourceLimits: { maxOldGenerationSizeMb: 512 },
    })
    worker.stdout.resume()
    worker.stderr.resume()
    const timer = setTimeout(() => {
      fout(new Melding('De bewerking duurde te lang. Probeer een kleiner bestand.'))
      void worker.terminate()
    }, 60000)
    worker.once('message', (antwoord: Resultaat) => {
      clearTimeout(timer)
      if (antwoord.fout) fout(new Melding(antwoord.fout))
      else ok(antwoord)
      void worker.terminate()
    })
    worker.once('error', fout)
    worker.once('exit', () => {
      clearTimeout(timer)
      fout(new Melding('De bestandsbewerker is gestopt. Controleer de installatie en het bestand.'))
    })
  })
}

function antwoord(gegevens: Record<string, unknown>) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(gegevens) }],
    structuredContent: gegevens,
  }
}
let bezig = 0
export async function lokaal(
  taak: string,
  parameters: Record<string, unknown> = {},
  namen: string[] = [],
  doel?: string,
) {
  if (bezig >= 2)
    return {
      isError: true,
      content: [
        { type: 'text' as const, text: 'Er lopen al twee bewerkingen. Probeer het zo opnieuw.' },
      ],
    }
  bezig++
  try {
    const root = await map()
    if (taak === 'lijst') return antwoord(await lijst(root))
    if (doel && process.env.KANTOOR_ALLEEN_LEZEN === '1')
      throw new Melding('Deze server staat op alleen-lezen.')
    if (Buffer.byteLength(JSON.stringify(parameters)) > 256 * 1024)
      throw new Melding('Gebruik maximaal 256 KiB aan parameters.')
    let resterend = limiet
    const bronnen = []
    for (const naam of namen) {
      const bytes = await lees(root, naam, resterend)
      resterend -= bytes.byteLength
      bronnen.push(bytes)
    }
    const { gegevens, data } = await verwerk(taak, parameters, bronnen)
    if (doel) {
      if (!data || (await map()) !== root)
        throw new Melding('Geen geldige uitvoer of de werkmap is veranderd.')
      await bewaar(root, doel, data)
      return antwoord({ ...gegevens, bestand: basename(doel), bytes: data.byteLength })
    }
    return antwoord(gegevens)
  } catch (error) {
    const text =
      error instanceof Melding
        ? error.message
        : 'Bewerken mislukt. Controleer de werkmap, de installatie en het bestand.'
    return { isError: true, content: [{ type: 'text' as const, text }] }
  } finally {
    bezig--
  }
}
