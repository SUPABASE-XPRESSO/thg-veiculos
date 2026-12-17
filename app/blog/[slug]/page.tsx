import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { Content } from 'v0-cms/react'
import { formatDatePtBr } from '@/lib/format-date'
import { cms, getPublishedPosts } from '@/lib/cms'
import { site, whatsappLink } from '@/lib/site'
import { absoluteUrl } from '@/lib/seo'
import { JsonLd } from '@/components/json-ld'

type Props = { params: Promise<{ slug: string }> }

async function getPost(slug: string) {
  const post = await cms.getEntry('blog', slug)
  if (!post || post.data.status !== 'published') return null
  return post
}

export async function generateStaticParams() {
  const posts = await getPublishedPosts()
  return posts.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return {}
  const url = `/blog/${post.slug}`
  return {
    title: post.title,
    description: post.data.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: post.title,
      description: post.data.description,
      publishedTime: post.data.date ? String(post.data.date) : undefined,
      images: post.data.image ? [{ url: post.data.image, alt: post.title }] : undefined,
    },
  }
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug)
  if (!post) notFound()

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8 px-4 py-10 md:py-14">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.data.description,
          datePublished: post.data.date ? String(post.data.date) : undefined,
          image: post.data.image ? absoluteUrl(post.data.image) : undefined,
          mainEntityOfPage: absoluteUrl(`/blog/${post.slug}`),
          inLanguage: 'pt-BR',
          author: { '@type': 'Organization', name: site.name, url: absoluteUrl('/') },
          publisher: {
            '@type': 'Organization',
            name: site.name,
            logo: { '@type': 'ImageObject', url: absoluteUrl('/images/thg-logo.png') },
          },
        }}
      />
      <Link href="/blog" className="flex items-center gap-2 self-start text-sm font-semibold hover:text-primary">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Voltar ao blog
      </Link>

      <header className="flex flex-col gap-4">
        {post.data.date && (
          <time dateTime={post.data.date} className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            {formatDatePtBr(post.data.date)}
          </time>
        )}
        <h1 className="text-3xl font-bold leading-tight tracking-tight text-balance md:text-5xl">{post.title}</h1>
        <span aria-hidden="true" className="h-1.5 w-20 bg-primary" />
        {post.data.description && (
          <p className="text-lg leading-relaxed text-muted-foreground text-pretty">{post.data.description}</p>
        )}
      </header>

      {post.data.image && (
        <img src={post.data.image} alt="" className="aspect-video w-full rounded-lg border object-cover" />
      )}

      <Content
        markdown={post.body}
        className="prose max-w-none prose-headings:font-bold prose-a:text-primary prose-strong:text-foreground prose-table:text-sm"
      />

      <aside className="flex flex-col gap-4 rounded-lg bg-ink p-6 text-ink-foreground md:flex-row md:items-center md:justify-between">
        <p className="font-semibold text-pretty">Procurando um seminovo revisado e com procedência?</p>
        <a
          href={whatsappLink(`Olá, ${site.name}! Li o artigo "${post.title}" e gostaria de atendimento.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Falar no WhatsApp
        </a>
      </aside>
    </article>
  )
}
