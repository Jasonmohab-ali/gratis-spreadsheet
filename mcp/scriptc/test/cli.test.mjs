import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, existsSync, readFileSync, rmSync, statSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { omzetten } from '../omzetten.ts'

const ext = 'xlsx'
const programma = join(
  import.meta.dirname,
  '../dist',
  `kantoor-${ext}${process.platform === 'win32' ? '.exe' : ''}`,
)
const bron = join(import.meta.dirname, '../voorbeeld.csv')
const tekst = readFileSync(bron, 'utf8')
function start(args, input = '') {
  return spawnSync(programma, args, {
    env: { PATH: '' },
    input,
    timeout: 10000,
    maxBuffer: 24 * 1024 * 1024,
  })
}

test('werkt zonder Node in PATH en levert dezelfde bytes als de TypeScript-bron', () => {
  for (const invoer of [
    tekst,
    `\uFEFF${tekst.replaceAll('\n', '\r\n')}`,
    ...[
      'A;B\n=2+2;000234\n"12,50";9,5\n',
      'A,B\n"NL, één",13.1\n',
      'A\tB\n"Een\nregel"\t2\n',
      'A;B\n_a;_x0041_\n',
      `A;B\n${'naam;1,20\n'.repeat(1100)}`,
      'X'.repeat(30000),
      Array.from({ length: 29 }, (_, i) => String(i)).join(';'),
    ],
  ]) {
    const resultaat = start(['-', '-'], invoer)
    assert.equal(resultaat.status, 0, resultaat.stderr?.toString())
    assert.equal(resultaat.stderr.length, 0)
    assert.ok(
      resultaat.stdout.equals(omzetten(invoer)),
      `Uitvoer verschilt voor ${invoer.slice(0, 40)}`,
    )
  }
})

test('bewaart de uitvoer apart en weigert een bestaande naam of koppeling', (t) => {
  const map = mkdtempSync(join(tmpdir(), 'omzetter-'))
  t.after(() => rmSync(map, { recursive: true, force: true }))
  const doel = join(map, `Geldzaken café.${ext}`)
  const run = start([bron, doel])
  assert.equal(run.status, 0, run.stderr.toString())
  assert.equal(run.stdout.length, 0)
  assert.deepEqual(readFileSync(doel), Buffer.from(omzetten(tekst)))
  assert.equal(start(['-', doel], tekst).status, 1)
  if (process.platform !== 'win32') {
    assert.equal(statSync(doel).mode & 0o077, 0)
    const pad = join(map, `Link.${ext}`)
    symlinkSync(doel, pad)
    assert.equal(start(['-', pad], tekst).status, 1)
  }
  assert.deepEqual(readFileSync(doel), Buffer.from(omzetten(tekst)))
  const fout = join(map, `Fout.${ext}`)
  assert.equal(start(['-', fout], '').status, 1)
  assert.equal(existsSync(fout), false)
  assert.equal(start([join(map, 'Niets'), fout]).status, 1)
  assert.equal(existsSync(fout), false)
})

test('weigert ongeldige invoer, grote bestanden en een onjuist achtervoegsel', () => {
  const help = start(['--help'])
  assert.equal(help.status, 0)
  assert.match(help.stdout.toString(), /Gebruik kantoor-/)
  assert.equal(start(['-', 'uitvoer.js'], tekst).status, 2)
  assert.equal(start([]).status, 2)
  for (const invoer of [
    '',
    ' ',
    '\u0000',
    Buffer.from([0xff, 0xff]),
    'x'.repeat(262145),
    ...[
      'A;B\n"regel;1\n',
      'A\n"regel"x',
      'A;B\n1',
      'A"X',
      'x'.repeat(32768),
      `${'A;'.repeat(256)}B`,
      '1\n'.repeat(10001),
    ],
  ]) {
    const resultaat = start(['-', '-'], invoer)
    assert.equal(
      resultaat.status,
      1,
      `ongeldige invoer: ${String(invoer).slice(0, 40)} (${resultaat.stderr})`,
    )
    assert.ok(resultaat.stderr.length > 0)
    assert.equal(resultaat.stdout.length, 0)
  }
})
