import './style.css'
import { app } from './config.mjs'
import type { Metadata } from 'next'
const site = new URL('https://' + app.repo + '.vercel.app')
const title = app.title + ' (' + app.alt + '-alternatief)'
export const metadata: Metadata = {
  metadataBase: site,
  alternates: { canonical: site },
  title,
  description: app.description,
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon-192.png' },
  openGraph: {
    url: site,
    title,
    description: app.description,
    locale: 'nl_NL',
    type: 'website',
  },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl">
      <body style={{ '--accent': app.color } as React.CSSProperties}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'SoftwareApplication',
              name: app.title,
              url: site.href,
              softwareVersion: '0.2.0',
              downloadUrl:
                'https://github.com/Jasonmohab-ali/' +
                app.repo +
                '/releases/latest',
              description: app.description,
              inLanguage: 'nl',
              applicationCategory: 'BusinessApplication',
              operatingSystem: 'Web, Linux',
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
            }),
          }}
        />
        {children}
      </body>
    </html>
  )
}
