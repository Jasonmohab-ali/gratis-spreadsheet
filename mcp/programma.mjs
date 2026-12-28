import { Workbook } from '../editor/src/core/workbook.js'
import { workbookFromFile, workbookToXlsx } from '../editor/src/core/io.js'
import { parseCellRef, cellName } from '../editor/src/core/cell.js'
import { MAX_ROW, MAX_COL } from '../editor/src/core/refs.js'
import { Melding, controleer, bytesVan } from './pakket.mjs'
export { Melding }

function adres(naam) {
  const cel = parseCellRef(naam.toUpperCase())
  if (!cel || cel.r > MAX_ROW || cel.c > MAX_COL)
    throw new Melding('Het celadres valt buiten het werkblad.')
  return { r: cel.r, c: cel.c }
}

function formule(tekst) {
  const expr = tekst.toUpperCase().replace(/^=/, '')
  const bereik = expr.match(
    /^(SOM|SUM|GEMIDDELDE|AVERAGE|MIN|MAX|AANTAL|COUNT)\(([A-Z]{1,3}[1-9]\d{0,6}):([A-Z]{1,3}[1-9]\d{0,6})\)$/,
  )
  if (bereik) {
    const [, naam, links, rechts] = bereik
    const a = adres(links),
      b = adres(rechts)
    if ((Math.abs(a.c - b.c) + 1) * (Math.abs(a.r - b.r) + 1) > 100000)
      throw new Melding('Gebruik maximaal 100.000 cellen in één formule.')
    const functie = { SOM: 'SUM', GEMIDDELDE: 'AVERAGE', AANTAL: 'COUNT' }[naam] ?? naam
    return `${functie}(${links}:${rechts})`
  }
  const delen = expr.split(/[+*/-]/)
  if (
    delen.length <= 20 &&
    delen.every((w) => /^(?:[A-Z]{1,3}[1-9]\d{0,6}|\d+(?:\.\d+)?)$/.test(w))
  ) {
    for (const waarde of delen) if (/^[A-Z]/.test(waarde)) adres(waarde)
    return expr
  }
  throw new Melding(
    'Gebruik SOM, GEMIDDELDE, AANTAL, MIN of MAX op een bereik, of een eenvoudige berekening zoals =B2-C2.',
  )
}
function invoer(boek, blad, r, c, waarde) {
  const stijl = boek.getCell(blad.id, r, c)?.s
  const cell =
    waarde !== null && typeof waarde === 'object'
      ? { v: null, f: formule(waarde.formule) }
      : { v: waarde, f: null }
  if (stijl) cell.s = stijl
  return { r, c, cell }
}

export async function actie(taak, p, [bron]) {
  if (bron) controleer(bron, 'xl/workbook.xml')
  const boek = bron ? await workbookFromFile(bron, p.bestand ?? p.bron) : new Workbook()
  if (taak === 'maken' && !boek.renameSheet(boek.activeSheetId, p.blad))
    throw new Melding('Deze naam kan niet voor een werkblad worden gebruikt.')
  const blad = p.blad ? boek.sheetByName(p.blad) : boek.activeSheet
  if (!blad || blad.externalCache || blad.kind === 'chart')
    throw new Melding('Kies een bestaand werkblad met cellen.')
  if (taak === 'lezen') {
    const { r, c } = adres(p.start)
    if (r + p.rijen > MAX_ROW + 1 || c + p.kolommen > MAX_COL + 1)
      throw new Melding('Het bereik valt buiten het werkblad.')
    const cellen = []
    for (let rij = r; rij < r + p.rijen; rij++)
      for (let kol = c; kol < c + p.kolommen; kol++) {
        const cel = boek.getCell(blad.id, rij, kol)
        const waarde = boek.getValue(blad.id, rij, kol)
        if (waarde == null && !cel?.f) continue
        cellen.push({
          cel: cellName(rij, kol),
          waarde,
          ...(cel?.f ? { formule: `=${cel.f}` } : {}),
        })
      }
    return {
      gegevens: {
        blad: blad.name,
        bladen: boek.sheets
          .filter((b) => !b.externalCache && b.kind !== 'chart')
          .map((b) => b.name),
        cellen,
      },
    }
  }
  const invoeren = []
  if (taak === 'maken') {
    if (p.rijen.reduce((n, rij) => n + rij.length, 0) > 10000)
      throw new Melding('Maak per keer maximaal 10.000 cellen.')
    for (const [r, rij] of p.rijen.entries()) {
      for (const [c, waarde] of rij.entries()) {
        invoeren.push(invoer(boek, blad, r, c, waarde))
      }
    }
  } else {
    const gebruikt = new Set()
    for (const item of p.cellen) {
      const { r, c } = adres(item.cel)
      const sleutel = cellName(r, c)
      if (gebruikt.has(sleutel)) throw new Melding('Geef ieder celadres maar één keer op.')
      gebruikt.add(sleutel)
      invoeren.push(invoer(boek, blad, r, c, item.waarde))
    }
  }
  const gewijzigd = boek.setCells(blad.id, invoeren)
  if (!gewijzigd)
    throw new Melding('Geen cellen gewijzigd. Controleer de invoer en eventuele bladbeveiliging.')
  const data = await bytesVan(await workbookToXlsx(boek, { history: false }))
  controleer(data, 'xl/workbook.xml')
  return { gegevens: { blad: blad.name, gewijzigd }, data }
}
