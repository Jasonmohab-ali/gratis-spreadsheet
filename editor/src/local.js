import { disk } from '../../frontend/app/disk.mjs'
import { app } from '../../frontend/app/config.mjs'

const fs = disk(app.slug)
const profile = { uuid: 'local', username: 'Lokaal', email: '' }
const key = (k) => 'gratis-office:' + app.slug + ':' + k

// Keep the editor's filesystem contract, without loading a remote SDK.
globalThis.puter = {
  localOnly: true,
  env: 'web',
  auth: { isSignedIn: () => true, getUser: async () => profile },
  fs,
  kv: {
    get: async (k) => JSON.parse(localStorage.getItem(key(k)) ?? 'null'),
    set: async (k, v) => localStorage.setItem(key(k), JSON.stringify(v)),
    del: async (k) => localStorage.removeItem(key(k)),
  },
}
document.documentElement.lang = 'nl'
import './local.css'
