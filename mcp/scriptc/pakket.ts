// Ongecomprimeerde ZIP met alleen de onderdelen die de schrijver zelf aanmaakt.
export type Onderdeel = { pad: string; xml: string }

export function vrij(tekst: string): string {
  return tekst
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function crc32(data: Uint8Array): number {
  let crc = -1
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i]
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
  }
  return ~crc >>> 0
}

export function pakket(onderdelen: Onderdeel[]): Uint8Array {
  const inhoud: Uint8Array[] = []
  const index: Uint8Array[] = []
  const encoder = new TextEncoder()
  let positie = 0
  let indexLengte = 0
  for (const onderdeel of onderdelen) {
    const naam = encoder.encode(onderdeel.pad)
    const data = encoder.encode(onderdeel.xml)
    const controle = crc32(data)
    const lokaal = new Uint8Array(30)
    const lokaalData = new DataView(lokaal.buffer)
    lokaalData.setUint32(0, 0x04034b50, true)
    lokaalData.setUint16(4, 20, true)
    lokaalData.setUint16(6, 0x800, true)
    lokaalData.setUint16(12, 33, true)
    lokaalData.setUint32(14, controle, true)
    lokaalData.setUint32(18, data.length, true)
    lokaalData.setUint32(22, data.length, true)
    lokaalData.setUint16(26, naam.length, true)
    const centraal = new Uint8Array(46)
    const centraalData = new DataView(centraal.buffer)
    centraalData.setUint32(0, 0x02014b50, true)
    centraalData.setUint16(4, 20, true)
    centraal.set(lokaal.subarray(4), 6)
    centraalData.setUint32(42, positie, true)
    inhoud.push(lokaal, naam, data)
    index.push(centraal, naam)
    positie += lokaal.length + naam.length + data.length
    indexLengte += centraal.length + naam.length
  }
  const einde = new Uint8Array(22)
  const eindeData = new DataView(einde.buffer)
  eindeData.setUint32(0, 0x06054b50, true)
  eindeData.setUint16(8, onderdelen.length, true)
  eindeData.setUint16(10, onderdelen.length, true)
  eindeData.setUint32(12, indexLengte, true)
  eindeData.setUint32(16, positie, true)
  const compleet = new Uint8Array(positie + indexLengte + einde.length)
  let offset = 0
  for (const deel of [...inhoud, ...index, einde]) {
    compleet.set(deel, offset)
    offset += deel.length
  }
  return compleet
}

export const relaties = 'http://schemas.openxmlformats.org/package/2006/relationships'
export const office = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
export const xmlKop = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
export const typen =
  '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'
export function begin(doel: string): Onderdeel {
  return {
    pad: '_rels/.rels',
    xml: `${xmlKop}<Relationships xmlns="${relaties}"><Relationship Id="rId1" Type="${office}/officeDocument" Target="${doel}"/></Relationships>`,
  }
}
