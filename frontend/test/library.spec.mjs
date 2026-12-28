import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { app } from '../app/config.mjs'
import { edit, verifyExport, ready } from './workflow.mjs'

async function waitForOffline(page) {
  await page.goto('/')
  await expect(
    page.getByText('Offline beschikbaar', { exact: true }),
  ).toBeVisible({ timeout: 60000 })
  await page.context().setOffline(true)
  await page.reload()
  await expect(page.locator('h1')).toBeVisible()
}

test('de startpagina blijft bruikbaar met toetsenbord en bij 320 pixels', async ({
  page,
}) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.locator('.primary')).toBeFocused()
  for (const width of [320, 375, 768, 1280]) {
    await page.setViewportSize({ width, height: 820 })
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true)
  }
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  expect(audit.violations).toEqual([])
})

test('invoer met de juiste extensie en verkeerde inhoud wordt geweigerd', async ({
  page,
}) => {
  await page.goto('/')
  await page.locator('input[type=file]').setInputFiles({
    name: 'proef.' + app.ext,
    mimeType: 'text/plain',
    buffer: Buffer.from('test'),
  })
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    'bestandsformaat',
  )
  await expect(page.getByRole('listitem')).toHaveCount(0)
})

test('maak zonder netwerk een leeg bestand en bewaar het lokaal', async ({
  page,
}) => {
  await waitForOffline(page)
  await page.locator('.primary').click()
  await ready(page)
  await page.keyboard.press('Control+s')
  await expect
    .poll(
      () =>
        page.evaluate(
          async (folder) =>
            (await globalThis.puter.fs.readdir(folder)).filter((f) => !f.is_dir)
              .length,
          app.folder,
        ),
      { timeout: 12000 },
    )
    .toBe(1)
  await page.goto('/')
  await expect(page.locator('li a')).toHaveCount(1)
  await expect(page.locator('li a b')).toHaveText(/^Naamlo(?:os|ze)/)
})

test('open, bewerk, download en verwijder een voorbeeld zonder netwerk', async ({
  page,
}) => {
  const foreign = []
  const errors = []
  page.on('request', (req) => {
    const url = new URL(req.url())
    if (url.protocol.startsWith('http') && url.hostname !== '127.0.0.1')
      foreign.push(url.origin)
  })
  page.on('pageerror', (err) => errors.push(err.message))
  await waitForOffline(page)
  await page.locator('.example').click()
  await ready(page)
  await edit(page)
  await page.keyboard.press('Control+s')
  await expect
    .poll(
      () =>
        page.evaluate(async (folder) => {
          const entries = await globalThis.puter.fs.readdir(folder)
          const file = entries.find((f) => !f.is_dir)
          return file && file.modified > file.created
        }, app.folder),
      { timeout: 15000 },
    )
    .toBe(true)
  await page.goto('/')
  await expect(page.getByRole('listitem')).toHaveCount(1)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page
      .getByRole('button', { name: /^Download / })
      .first()
      .click(),
  ])
  expect(download.suggestedFilename()).toMatch(
    new RegExp('\\.' + app.ext + '$'),
  )
  await verifyExport(await download.path())
  await page.locator('li a').click()
  await ready(page)
  await page.goto('/')
  await page.getByRole('searchbox').fill('Nergens')
  await expect(page.getByText('Geen bestanden gevonden')).toBeVisible()
  await page.getByRole('searchbox').clear()
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: /^Verwijder / }).click()
  await expect(page.getByText('Bestand verwijderd')).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(0)
  expect(foreign).toEqual([])
  expect(errors).toEqual([])
})

test.describe('bestandsnaam bij de eerste start', () => {
  test.use({ serviceWorkers: 'block' })
  test('opent een eigen bestand zonder de naam naar de webserver te sturen', async ({
    page,
  }) => {
    const name = 'Proefbrief 1 & 2 + één # 51.' + app.ext
    const requests = []
    page.on('request', (req) => {
      const url = new URL(req.url())
      if (url.protocol.startsWith('http'))
        requests.push(url.pathname + url.search)
    })
    await page.goto('/')
    await page.locator('input[type=file]').setInputFiles({
      name,
      mimeType: 'application/octet-stream',
      buffer: await readFile(
        new URL('../public/voorbeeld.' + app.ext, import.meta.url),
      ),
    })
    await ready(page)
    await expect
      .poll(() => decodeURIComponent(new URL(page.url()).hash))
      .toContain(name)
    await page.reload()
    await ready(page)
    expect(decodeURIComponent(new URL(page.url()).hash)).toContain(name)
    expect(requests).toContain('/bewerken/index.html')
    expect(requests.filter((path) => path.includes('Proefbrief'))).toEqual([])
    await page.goto('/')
    await expect(page.locator('li a b')).toHaveText(name)
  })
})

test('zet lokale tekst offline om en bewaart de nieuwe kopie onder de juiste naam', async ({
  page,
}) => {
  await waitForOffline(page)
  const fouten = []
  page.on('pageerror', (err) => fouten.push(err.message))
  const invoer = await readFile(
    new URL('../../mcp/scriptc/voorbeeld.csv', import.meta.url),
  )
  const bestanden = page.locator('input[type=file]')
  await expect(bestanden).toHaveAttribute(
    'accept',
    '.' + app.ext + ',.csv,.tsv',
  )
  await bestanden.setInputFiles({
    name: 'Beschadigd.csv',
    mimeType: 'text/plain',
    buffer: Buffer.from([0xc3, 0x28]),
  })
  await expect(page.getByRole('main').getByRole('alert')).toContainText('UTF-8')
  await bestanden.setInputFiles({
    name: 'Groot.csv',
    mimeType: 'text/plain',
    buffer: Buffer.alloc(262145, 65),
  })
  await expect(page.getByRole('main').getByRole('alert')).toContainText(
    '256 KiB',
  )
  await expect(page.locator('li a')).toHaveCount(0)
  const naam = 'Buurtmarkt €'
  await bestanden.setInputFiles({
    name: naam + '.csv',
    mimeType: 'text/plain',
    buffer: invoer,
  })
  await ready(page)
  await expect
    .poll(() => decodeURIComponent(new URL(page.url()).hash))
    .toContain(naam + '.' + app.ext)
  await page.goto('/')
  await expect(page.locator('li a b')).toHaveText(naam + '.' + app.ext)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('li button').first().click(),
  ])
  const bytes = await readFile(await download.path())
  expect(bytes.length).toBeGreaterThan(500)
  expect(bytes.subarray(0, 2).toString()).toBe(app.ext === 'pdf' ? '%P' : 'PK')
  expect(fouten).toEqual([])
})
