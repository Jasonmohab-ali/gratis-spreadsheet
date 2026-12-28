import type { ToolMetadata, InferSchema } from 'xmcp'
import { z } from 'zod'
import { lokaal, bestand } from '../lokaal'
const waarde = z
  .union([
    z.string().max(4000),
    z.number().finite(),
    z.boolean(),
    z.null(),
    z.object({ formule: z.string().min(2).max(120) }),
  ])
  .describe(
    'Getal, tekst, boolean of null. Tekst blijft letterlijk staan. Gebruik voor rekenen een object met formule, bijvoorbeeld =SOM(B2:B8), =GEMIDDELDE(C1:C3) of =B2-C2.',
  )
export const metadata: ToolMetadata = {
  name: 'xlsx_maken',
  description: 'Maak een nieuw XLSX-bestand met één werkblad. Zet rijen vanaf cel A1.',
  annotations: {
    title: 'Rekenblad maken',
    readOnlyHint: false,
    idempotentHint: false,
    openWorldHint: false,
    destructiveHint: false,
  },
}
export const schema = {
  bestand,
  blad: z.string().trim().min(1).max(31).default('Blad1'),
  rijen: z.array(z.array(waarde).min(1).max(100)).min(1).max(1000),
}
export default async function uitvoeren(invoer: InferSchema<typeof schema>) {
  return lokaal('maken', invoer, [], invoer.bestand)
}
