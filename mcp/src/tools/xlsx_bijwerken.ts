import type { ToolMetadata, InferSchema } from 'xmcp'
import { z } from 'zod'
import { lokaal, bestand, uitvoer } from '../lokaal'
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
  name: 'xlsx_bijwerken',
  description:
    'Bewerk afzonderlijke cellen en sla een nieuwe XLSX op. Gebruik null om een cel te legen. Vermeld het werkblad of gebruik het actieve blad.',
  annotations: {
    title: 'Cellen bijwerken',
    readOnlyHint: false,
    idempotentHint: false,
    openWorldHint: false,
    destructiveHint: false,
  },
}
export const schema = {
  bron: bestand,
  uitvoer,
  blad: z.string().trim().min(1).max(31).optional(),
  cellen: z
    .array(
      z.object({
        cel: z
          .string()
          .regex(/^[A-Za-z]{1,3}[1-9][0-9]{0,6}$/)
          .describe('Celadres in A1-notatie.'),
        waarde,
      }),
    )
    .min(1)
    .max(500),
}
export default async function uitvoeren(invoer: InferSchema<typeof schema>) {
  return lokaal('bijwerken', invoer, [invoer.bron], invoer.uitvoer)
}
