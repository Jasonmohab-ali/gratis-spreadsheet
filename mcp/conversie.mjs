import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { extensie } from './src/formaat.ts'
import { omzetten } from './scriptc/omzetten.ts'

// Alleen tekst gaat via een pijp naar het programma. De worker krijgt geen bestandsnamen mee voor de omzetter.
export function conversie(bron, Melding) {
  const naam = `kantoor-${extensie}${process.platform === 'win32' ? '.exe' : ''}`
  const programma = join(import.meta.dirname, 'scriptc', 'dist', naam)
  if (!existsSync(programma)) {
    try {
      return { gegevens: { omzetter: 'TypeScript' }, data: omzetten(bron) }
    } catch {
      throw new Melding('Controleer de opmaak, lengte en tekens van de invoer.')
    }
  }
  const resultaat = spawnSync(programma, ['-', '-'], {
    input: bron,
    env: {},
    cwd: import.meta.dirname,
    windowsHide: true,
    timeout: 15000,
    maxBuffer: 24 * 1024 * 1024,
  })
  if (resultaat.error || resultaat.status !== 0 || !resultaat.stdout?.length)
    throw new Melding(
      'De lokale omzetter kon het bestand niet maken. Controleer de invoer en de installatie van de omzetter.',
    )
  return { gegevens: { omzetter: 'scriptc' }, data: resultaat.stdout }
}
