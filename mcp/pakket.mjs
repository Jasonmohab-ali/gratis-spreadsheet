import { unzipSync } from 'fflate'
export class Melding extends Error {}

export function controleer(bytes, onderdeel) {
  let aantal = 0,
    omvang = 0
  const namen = new Set()
  // Lees eerst de inhoudsopgave, zonder de onderdelen uit te pakken.
  unzipSync(bytes, {
    filter: ({ name, originalSize }) => {
      aantal++
      omvang += originalSize
      if (aantal > 6000 || omvang > 96 * 1024 * 1024)
        throw new Melding('Het uitgepakte bestand is te groot.')
      if (
        namen.has(name) ||
        name.startsWith('/') ||
        name.split('/').includes('..') ||
        /(?:^|\/)(?:_xmlsignatures|vbaProject\.bin)(?:\/|$)/i.test(name)
      )
        throw new Melding(
          'Gebruik een normaal Office-bestand zonder macro’s of digitale handtekeningen.',
        )
      namen.add(name)
      return false
    },
  })
  if (!namen.has('[Content_Types].xml') || !namen.has(onderdeel))
    throw new Melding('Het bestand heeft niet de verwachte Office-indeling.')
}

export async function bytesVan(blob) {
  return new Uint8Array(await blob.arrayBuffer())
}
