import type { ToolMetadata, InferSchema } from 'xmcp'
import { lokaal, bestand, tekst } from '../lokaal'

export const metadata: ToolMetadata = {
  name: 'xlsx_van_csv',
  description:
    'Maak een nieuw XLSX-bestand van CSV-tekst. De eerste rij bevat de koppen. Formuleachtige invoer blijft tekst.',
  annotations: {
    title: 'CSV omzetten naar een rekenblad',
    readOnlyHint: false,
    destructiveHint: false,
    idempotentHint: false,
    openWorldHint: false,
  },
}
export const schema = {
  bestand,
  bron: tekst
    .min(1)
    .refine(
      (t) =>
        !t.includes('\uFFFD') &&
        ![...t].some((c) => {
          const code = c.codePointAt(0) ?? 0
          return code >= 0xd800 && code <= 0xdfff
        }),
      'Controleer de tekens van de invoer.',
    )
    .describe(
      'Een tabel met gelijke aantallen velden. Gebruik puntkomma, komma of tab als scheidingsteken. Zet velden met scheidingstekens tussen dubbele aanhalingstekens.',
    ),
}
export default async function uitvoeren({ bron, bestand: doel }: InferSchema<typeof schema>) {
  return lokaal('omzetten', { bron }, [], doel)
}
