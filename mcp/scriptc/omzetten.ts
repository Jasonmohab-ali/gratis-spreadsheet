import { opschonen } from './opschonen.ts'
import { pakket, vrij, begin, typen, relaties, office, xmlKop } from './pakket.ts'

function scheiding(tekst: string): string {
  let citaat = false
  let komma = false
  for (let i = 0; i < tekst.length; i++) {
    const c = tekst[i]
    if (c === '"') citaat = !citaat
    if (citaat) continue
    if (c === '\n') break
    if (c === ';' || c === '\t') return c
    if (c === ',') komma = true
  }
  return komma ? ',' : ';'
}

function kolom(index: number): string {
  let letters = ''
  while (index > 0) {
    index--
    letters = String.fromCharCode(65 + (index % 26)) + letters
    index = Math.floor(index / 26)
  }
  return letters
}

function cel(positie: string, tekst: string, kop: boolean, geciteerd: boolean): string {
  if (tekst.length > 32767) throw new Error('Gebruik hoogstens 32.767 tekens per cel.')
  // Behoud rekeningnummers, voorloopnullen en formuleachtige tekst als tekst.
  if (!kop && !geciteerd && tekst.length <= 15 && /^-?(0|[1-9][0-9]*)([.,][0-9]+)?$/.test(tekst)) {
    return `<c r="${positie}"><v>${tekst.replace(',', '.')}</v></c>`
  }
  const inhoud = vrij(tekst).replace(/_x([0-9a-fA-F]{4})_/g, '_x005F_x$1_')
  return `<c r="${positie}" s="${kop ? 1 : 0}" t="inlineStr"><is><t xml:space="preserve">${inhoud}</t></is></c>`
}

function tabel(tekst: string): string {
  const sep = scheiding(tekst)
  const rijen: string[] = []
  let velden: string[] = []
  let binnen = false
  let geciteerd = false
  let gesloten = false
  let veld = ''
  let aantal = 0
  let breedte = 0
  const bron = tekst.endsWith('\n') ? tekst : `${tekst}\n`
  for (let i = 0; i < bron.length; i++) {
    const c = bron[i]
    if (binnen) {
      if (c === '"') {
        if (bron[i + 1] === '"') {
          veld += '"'
          i++
        } else {
          binnen = false
          gesloten = true
        }
      } else veld += c
      continue
    }
    if (c === sep || c === '\n') {
      const nr = rijen.length + 1
      if (velden.length >= 256 || nr > 10000 || ++aantal > 60000)
        throw new Error('Gebruik hoogstens 10.000 rijen, 256 kolommen en 60.000 cellen.')
      velden.push(cel(kolom(velden.length + 1) + nr, veld, nr === 1, geciteerd))
      veld = ''
      geciteerd = false
      gesloten = false
      if (c === '\n') {
        if (rijen.length === 0) breedte = velden.length
        if (velden.length !== breedte)
          throw new Error(`Rij ${nr} heeft een ander aantal kolommen dan de kopregel.`)
        rijen.push(`<row r="${nr}">${velden.join('')}</row>`)
        velden = []
      }
    } else if (gesloten)
      throw new Error(
        'Gebruik na een sluitend aanhalingsteken direct een scheidingsteken of nieuwe regel.',
      )
    else if (c === '"') {
      if (veld !== '') throw new Error('Zet het hele veld tussen dubbele aanhalingstekens.')
      binnen = true
      geciteerd = true
    } else veld += c
  }
  if (binnen) throw new Error('Er ontbreekt een afsluitend aanhalingsteken.')
  return `<cols><col min="1" max="${breedte}" width="22" customWidth="1"/></cols><sheetData>${rijen.join('')}</sheetData><autoFilter ref="A1:${kolom(breedte)}${rijen.length}"/>`
}

const blad = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.'
const opmaak = `${xmlKop}<styleSheet xmlns="${blad}">
<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF126846"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="1"><border/></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`

export function omzetten(bron: string): Uint8Array {
  const inhoud = tabel(opschonen(bron))
  return pakket([
    begin('xl/workbook.xml'),
    {
      pad: '[Content_Types].xml',
      xml: `${xmlKop}${typen}<Override PartName="/xl/workbook.xml" ContentType="${mime}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${mime}styles+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${mime}worksheet+xml"/></Types>`,
    },
    {
      pad: 'xl/_rels/workbook.xml.rels',
      xml: `${xmlKop}<Relationships xmlns="${relaties}"><Relationship Id="rId1" Type="${office}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${office}/styles" Target="styles.xml"/></Relationships>`,
    },
    {
      pad: 'xl/workbook.xml',
      xml: `${xmlKop}<workbook xmlns="${blad}" xmlns:r="${office}"><sheets><sheet name="Gegevens" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    },
    { pad: 'xl/styles.xml', xml: opmaak },
    {
      pad: 'xl/worksheets/sheet1.xml',
      xml: `${xmlKop}<worksheet xmlns="${blad}">${inhoud}</worksheet>`,
    },
  ])
}
