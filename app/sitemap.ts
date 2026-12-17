import type { MetadataRoute } from 'next'
import { getPublishedPosts } from '@/lib/cms'
import { absoluteUrl } from '@/lib/seo'
import { getVehicleSummaries } from '@/lib/vehicles'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [vehicles, posts] = await Promise.all([getVehicleSummaries(), getPublishedPosts()])

  return [
    { url: absoluteUrl('/'), changeFrequency: 'daily', priority: 1 },
    { url: absoluteUrl('/estoque'), changeFrequency: 'daily', priority: 0.9 },
    { url: absoluteUrl('/blog'), changeFrequency: 'weekly', priority: 0.6 },
    ...vehicles
      .filter((v) => v.status !== 'vendido')
      .map((v) => ({
        url: absoluteUrl(`/estoque/${v.slug}`),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
    ...posts.map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: p.data.date ? new Date(p.data.date) : undefined,
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    })),
  ]
}
