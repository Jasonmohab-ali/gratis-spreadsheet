import type { ToolMetadata } from 'xmcp'
import { lokaal } from '../lokaal'
export const metadata: ToolMetadata = {
  name: 'xlsx_lijst',
  description:
    'Toon maximaal 200 zichtbare XLSX-bestanden in de gekozen werkmap. Geef alleen namen en bestandsgroottes terug.',
  annotations: {
    title: 'XLSX-bestanden tonen',
    readOnlyHint: true,
    idempotentHint: true,
    openWorldHint: false,
    destructiveHint: false,
  },
}
export const schema = {}
export default async function uitvoeren() {
  return lokaal('lijst')
}
