import 'fake-indexeddb/auto'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { disk } from '../app/disk.mjs'
test('gelijktijdige import behoudt beide bestanden en hernoemen behoudt identiteit', async () => {
  const fs = disk('test')
  const p = 'Map/Brief.docx'
  const [a, b] = await Promise.all(
    ['één', 'twee'].map((text) =>
      fs.write(p, new Blob([text]), { dedupeName: true }),
    ),
  )
  assert.notEqual(a.path, b.path)
  assert.equal(await (await fs.read(a.path)).text(), 'één')
  await assert.rejects(fs.rename(a.path, b.name), { code: 'exists' })
  await fs.rename(a.path, 'Nieuw.docx')
  assert.equal((await fs.stat({ uid: a.uid })).path, 'Map/Nieuw.docx')
  assert.equal((await fs.readdir('Map')).length, 2)
  await fs.delete(b.path)
  await assert.rejects(fs.read(b.path), { code: 'subject_does_not_exist' })
  assert.deepEqual(await disk('andere').readdir('Map'), [])
})

test('versies blijven gescheiden van werkbestanden en verdwijnen bij verwijderen', async () => {
  const fs = disk('geschiedenis')
  const path = 'Documents/Brief.docx'
  await fs.write(path, new Blob(['huidig']))
  await fs.write('Documents/.versions/Brief/1.docx', new Blob(['oud']))
  await fs.write('Documents/.versions/Brief/1.json', new Blob(['{}']))
  const entries = await fs.readdir('Documents')
  assert.equal(entries.filter((x) => !x.is_dir).length, 1)
  assert.equal(entries.find((x) => x.is_dir).name, '.versions')
  await fs.rename('Documents/.versions/Brief', 'Anders')
  assert.equal((await fs.readdir('Documents/.versions/Anders')).length, 2)
  await fs.rename('Documents/.versions/Anders', 'Brief')
  await fs.delete(path)
  assert.deepEqual(await fs.readdir('Documents'), [])
})
