import { Inter, Merriweather } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import ClientLayout from './components/ClientLayout'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { SITE_URL, SITE_NAME, DEFAULT_OG_IMAGE, ORGANIZATION_JSON_LD } from './lib/seo'

const inter = Inter({ 
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const merriweather = Merriweather({ 
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-merriweather',
  display: 'swap',
})

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Nyati Cement | Strong, Durable Cement Made in Tanzania',
    template: '%s | Nyati Cement',
  },
  description: 'Nyati Cement by Lake Cement Ltd: TBS-certified cement for every kind of construction, made at our integrated plant in Kimbiji, Dar es Salaam.',
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_TZ',
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630, alt: 'Nyati Cement' }],
  },
  twitter: { card: 'summary_large_image', images: [DEFAULT_OG_IMAGE] },
  formatDetection: { telephone: false },
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/favicon.png', type: 'image/png' },
      { url: '/images/favicon/web-app-manifest-192x192.png', type: 'image/png', sizes: '192x192' },
      { url: '/images/favicon/web-app-manifest-512x512.png', type: 'image/png', sizes: '512x512' }
    ],
    shortcut: [
      { url: '/favicon.png', type: 'image/png' }
    ],
    apple: [
      { url: '/favicon.png', type: 'image/png', sizes: '180x180' }
    ],
    other: [
      {
        rel: 'mask-icon',
        url: '/favicon.png',
        color: '#F49545' // Nyati Orange
      }
    ],
  },
}

export const viewport = {
  themeColor: '#173158',
}

export default function RootLayout({ children }) {  
  return (
    <html lang="en" className={`${inter.variable} ${merriweather.variable}`}>
      <body className="flex flex-col min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
        />
        <Analytics />
        <SpeedInsights />
        <Providers>
          <ClientLayout>
            {children}
          </ClientLayout>
        </Providers>
      </body>
    </html>
  )
}