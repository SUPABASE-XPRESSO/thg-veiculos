import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'
import cmsData from '@/lib/generated/cms-data.json'

export const cms = createCms({ config })

type BlogPost = NonNullable<Awaited<ReturnType<typeof cms.getEntry<'blog'>>>>

// Cloudflare Workers have no filesystem, so production reads the snapshot
// written by `pnpm cms:build`; development reads .v0-cms live for the editor.
const useLiveContent = process.env.NODE_ENV === 'development'

async function getAllPosts(): Promise<BlogPost[]> {
  if (useLiveContent) return cms.getEntries('blog')
  return cmsData.blog as unknown as BlogPost[]
}

export async function getAllBlogEntries() {
  return getAllPosts()
}

export async function getPost(slug: string) {
  const post = useLiveContent
    ? await cms.getEntry('blog', slug)
    : (await getAllPosts()).find((p) => p.slug === slug)
  if (!post || post.data.status !== 'published') return null
  return post
}

export async function getPublishedPosts() {
  const entries = await getAllPosts()
  return entries
    .filter((p) => p.data.status === 'published')
    .sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)))
}
