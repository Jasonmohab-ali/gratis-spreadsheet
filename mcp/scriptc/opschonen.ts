export function opschonen(bron: string): string {
  if (new TextEncoder().encode(bron).length > 262144)
    throw new Error('Gebruik maximaal 256 KiB aan tekst.')
  if (!bron.trim()) throw new Error('Geef eerst tekst op.')
  for (let i = 0; i < bron.length; i++) {
    const code = bron.charCodeAt(i)
    if ((code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 65535 || code === 65534)
      throw new Error('Gebruik gewone tekst zonder besturingstekens.')
  }
  return bron
    .replace(/^\uFEFF/, '')
    .replaceAll('\r\n', '\n')
    .replaceAll('\r', '\n')
}
