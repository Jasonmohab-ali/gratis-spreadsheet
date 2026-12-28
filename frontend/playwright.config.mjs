import { defineConfig } from '@playwright/test'
import { app } from './app/config.mjs'

const ports = { xlsx: 47621, docx: 47622, pptx: 47623, pdf: 47624 }
const port = ports[app.ext]
const baseURL = 'http://127.0.0.1:' + port
export default defineConfig({
  testDir: './test',
  testMatch: '**/*.spec.mjs',
  timeout: 90000,
  workers: 1,
  use: {
    baseURL,
    locale: 'nl-NL',
    viewport: { width: 1360, height: 840 },
    launchOptions: { executablePath: process.env.CHROME_BIN },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command:
      'python3 -m http.server ' + port + ' --bind 127.0.0.1 --directory out',
    url: baseURL,
    stderr: 'ignore',
  },
})
