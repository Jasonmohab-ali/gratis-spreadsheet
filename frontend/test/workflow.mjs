import { expect } from '@playwright/test'
import { execFileSync } from 'node:child_process'
export async function ready(page) {
  await page.waitForURL(/bewerken/)
  await page
    .locator('.name-box')
    .first()
    .waitFor({ state: 'attached', timeout: 15000 })
  await expect(page.getByText('Bestand', { exact: true }).first()).toBeVisible()
}
export async function edit(page) {
  await page.locator('.name-box').fill('A11')
  await page.keyboard.press('Enter')
  await page.keyboard.type('Proeftekst Utrecht IJsselmeer')
  await page.keyboard.press('Enter')
}
export async function verifyExport(path) {
  execFileSync('python3', [
    '-c',
    `import sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
    assert any(b'Proeftekst Utrecht IJsselmeer' in z.read(n) for n in z.namelist() if n.startswith('xl/') and n.endswith('.xml'))
 `,
    path,
  ])
}
