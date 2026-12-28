/** A transaction covers the name check, file data and metadata together. */
export function disk(namespace) {
  let connection
  function database() {
    return (connection ??= new Promise((resolve, reject) => {
      const req = indexedDB.open('gratis-office-' + namespace, 1)
      req.onupgradeneeded = () => {
        const table = req.result.createObjectStore('files', { keyPath: 'path' })
        table.createIndex('uid', 'uid', { unique: true })
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    }))
  }
  async function run(mode, action) {
    const db = await database()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('files', mode)
      const table = tx.objectStore('files')
      let result
      tx.oncomplete = () => resolve(result)
      tx.onabort = () => reject(tx.error || new Error('Opslaan mislukt'))
      const read = (req) =>
        new Promise((ok, fail) => {
          req.onsuccess = () => ok(req.result)
          req.onerror = () => fail(req.error)
        })
      const get = (path) =>
        read(
          typeof path === 'string'
            ? table.get(path)
            : table.index('uid').get(path.uid),
        )
      action(table, get, read).then(
        (x) => {
          result = x
        },
        (error) => {
          reject(error)
          try {
            tx.abort()
          } catch {}
        },
      )
    })
  }
  function meta(entry) {
    if (!entry)
      throw Object.assign(new Error('Bestand niet gevonden'), {
        code: 'subject_does_not_exist',
        error: 'subject_does_not_exist',
      })
    const { data, ...info } = entry
    return info
  }
  function conflict() {
    throw Object.assign(new Error('Deze naam bestaat al.'), {
      code: 'exists',
      error: 'item_with_same_name_exists',
    })
  }
  return {
    mkdir: async (path) => ({ path, is_dir: true }),
    stat: (path) => run('readonly', async (_, get) => meta(await get(path))),
    read: (path) =>
      run('readonly', async (_, get) => {
        const entry = await get(path)
        meta(entry)
        return entry.data
      }),
    readdir: (folder) =>
      run('readonly', async (table, _, read) => {
        const prefix = folder + '/'
        const entries = new Map()
        for (const row of await read(
          table.getAll(IDBKeyRange.bound(prefix, prefix + '\uffff')),
        )) {
          const name = row.path.slice(prefix.length).split('/')[0]
          const path = prefix + name
          entries.set(
            path,
            row.path === path ? meta(row) : { path, name, is_dir: true },
          )
        }
        return [...entries.values()].sort(
          (a, b) => (b.modified || 0) - (a.modified || 0),
        )
      }),
    write: (path, data, { overwrite = false, dedupeName = false } = {}) =>
      run('readwrite', async (table, get) => {
        let existing = await get(path)
        if (existing && dedupeName) {
          const original = path
          let n = 2
          do {
            path = original.replace(/(\.[^./]+)?$/, ' (' + n++ + ')$1')
          } while (await get(path))
          existing = null
        }
        if (existing && !overwrite) conflict()
        const now = Date.now()
        const file = {
          path,
          name: path.split('/').pop(),
          uid:
            existing?.uid ??
            Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-'),
          modified: now,
          created: existing?.created ?? now,
          size: data.size,
          data,
        }
        table.put(file)
        return meta(file)
      }),
    rename: (path, name) =>
      run('readwrite', async (table, get, read) => {
        const file = await get(path)
        if (!name.trim() || /[/\\]/.test(name))
          throw new Error('Ongeldige naam')
        const target = path.slice(0, path.lastIndexOf('/') + 1) + name
        if (target !== path && (await get(target))) conflict()
        if (!file) {
          const children = await read(
            table.getAll(IDBKeyRange.bound(path + '/', path + '/\uffff')),
          )
          if (!children.length) meta(file)
          if (
            target !== path &&
            (await read(
              table.count(IDBKeyRange.bound(target + '/', target + '/\uffff')),
            ))
          )
            conflict()
          for (const child of children) {
            table.delete(child.path)
            table.add({
              ...child,
              path: target + child.path.slice(path.length),
            })
          }
          return { name, path: target, is_dir: true }
        }
        table.delete(path)
        const updated = { ...file, path: target, name, modified: Date.now() }
        table.put(updated)
        return meta(updated)
      }),
    delete: (path, { recursive = false } = {}) =>
      run('readwrite', async (table, get, read) => {
        if (recursive) {
          table.delete(IDBKeyRange.bound(path + '/', path + '/\uffff'))
          table.delete(path)
          return
        }
        const file = meta(await get(path))
        table.delete(path)
        if (!path.includes('/.versions/') && /\.(docx|xlsx)$/i.test(path)) {
          const folder = path.slice(0, path.lastIndexOf('/') + 1) + '.versions/'
          const stem = file.name.slice(0, -5)
          const hash = (text) => {
            let value = 5381
            for (let i = 0; i < text.length; i++)
              value = (value * 33 + text.charCodeAt(i)) | 0
            return (value >>> 0).toString(36)
          }
          const tag =
            ' ~' + hash(file.uid) + hash(file.uid + ':' + file.uid.length)
          for (const key of await read(
            table.getAllKeys(IDBKeyRange.bound(folder, folder + '\uffff')),
          )) {
            const parent = key.slice(folder.length).split('/')[0]
            if (
              (/\.docx$/i.test(path) && parent === stem) ||
              (/\.xlsx$/i.test(path) && parent.endsWith(tag))
            )
              table.delete(key)
          }
        }
      }),
  }
}
