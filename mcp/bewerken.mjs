import { conversie } from './conversie.mjs'
import { parentPort, workerData } from 'node:worker_threads'
import { actie, Melding } from './programma.mjs'

const { taak, parameters, bronnen } = workerData
try {
  const { gegevens, data } =
    taak === 'omzetten'
      ? conversie(parameters.bron, Melding)
      : await actie(taak, parameters, bronnen)
  if (Buffer.byteLength(JSON.stringify(gegevens)) > 192 * 1024)
    throw new Melding('Het antwoord is te groot. Kies een kleiner deel van het bestand.')
  parentPort.postMessage({ gegevens, data })
} catch (error) {
  const fout =
    error instanceof Melding
      ? error.message
      : 'Deze bewerking is niet gelukt. Controleer het bestand, de inhoud en de bestandsindeling. Beveiligde bestanden worden niet ondersteund.'
  parentPort.postMessage({ fout })
}
