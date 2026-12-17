import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Montserrat } from 'next/font/google'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { WhatsappFloat } from '@/components/whatsapp-float'
import './globals.css'

const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-montserrat' })

export const metadata: Metadata = {
  title: {
    default: 'THG Veículos — Seminovos com procedência',
    template: '%s | THG Veículos',
  },
  description:
    'THG Veículos: carros seminovos revisados, com procedência e garantia. Financiamento facilitado e avaliação justa do seu usado na troca.',
  generator: 'v0.app',
  icons: { icon: '/images/thg-logo.png', apple: '/images/thg-logo.png' },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#1c1c1e',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className={`${montserrat.variable} bg-background`}>
      <body className="antialiased">
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <WhatsappFloat />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
