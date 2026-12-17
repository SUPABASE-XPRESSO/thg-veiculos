import { site } from '@/lib/site'

function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL
  if (explicit) return explicit.replace(/\/$/, '')
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (production) return `https://${production}`
  return 'http://localhost:3000'
}

export const siteUrl = resolveSiteUrl()

export const absoluteUrl = (path: string) => new URL(path, siteUrl).toString()

export const dealerJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'AutoDealer',
  '@id': `${siteUrl}/#dealer`,
  name: site.name,
  url: siteUrl,
  logo: absoluteUrl('/images/thg-logo.png'),
  image: absoluteUrl('/images/hero.png'),
  telephone: '+55-47-99630-7166',
  email: site.email,
  priceRange: '$$',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Jaraguá do Sul',
    addressRegion: 'SC',
    addressCountry: 'BR',
  },
  areaServed: ['Jaraguá do Sul', 'Guaramirim', 'Schroeder', 'Corupá', 'Pomerode', 'Blumenau', 'Joinville'],
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '18:00',
    },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '14:00' },
  ],
  sameAs: [site.instagram],
}
