import { readFileSync, cpSync, rmSync, writeFileSync } from 'node:fs'
import { app } from './app/config.mjs'
const target = 'public/bewerken'
rmSync(target, { force: true, recursive: true })
cpSync('../editor/dist', target, { recursive: true })
for (const file of [
  'mirror.html',
  'playground.html',
  'manifest.json',
  'worker',
  'email',
  'fixtures',
  'og',
])
  rmSync(target + '/' + file, { force: true, recursive: true })
writeFileSync(
  'public/manifest.webmanifest',
  JSON.stringify({
    name: app.title,
    short_name: app.title,
    lang: 'nl',
    start_url: '/',
    display: 'standalone',
    background_color: '#f7f8fa',
    theme_color: app.color,
    icons: [192, 512].map((size) => ({
      src: '/icon-' + size + '.png',
      sizes: size + 'x' + size,
      type: 'image/png',
    })),
  }),
)

const attribution = [
  readFileSync('../NOTICE.md', 'utf8'),
  readFileSync('../LICENSE', 'utf8'),
]
for (const name of ['next', 'react', 'react-dom', 'lucide-react']) {
  const file = name === 'next' ? 'license.md' : 'LICENSE'
  attribution.push(
    name + '\n' + readFileSync('node_modules/' + name + '/' + file, 'utf8'),
  )
}
writeFileSync('public/BRONNEN.txt', attribution.join('\n\n'))
