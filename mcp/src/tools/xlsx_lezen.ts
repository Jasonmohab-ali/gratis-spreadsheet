import type { ToolMetadata, InferSchema } from 'xmcp'
import { z } from 'zod'
import { lokaal, bestand } from '../lokaal'
export const metadata: ToolMetadata = {
  name: 'xlsx_lezen',
  description:
    'Lees werkbladnamen, waarden en formules uit een rechthoekig bereik in een XLSX. Zonder blad wordt het actieve werkblad gebruikt.',
  annotations: {
    title: 'Celbereik lezen',
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: false,
    destructiveHint: false,
  },
}
export const schema = {
  bestand,
  blad: z.string().trim().min(1).max(31).optional(),
  start: z
    .string()
    .regex(/^[A-Za-z]{1,3}[1-9][0-9]{0,6}$/)
    .describe('Celadres in A1-notatie.')
    .default('A1'),
  rijen: z.number().int().min(1).max(80).default(15),
  kolommen: z.number().int().min(1).max(32).default(8),
}
export default async function uitvoeren(invoer: InferSchema<typeof schema>) {
  return lokaal('lezen', invoer, [invoer.bestand])
}
