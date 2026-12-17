import type { Metadata } from 'next'
import Link from 'next/link'
import { formatDatePtBr } from '@/lib/format-date'
import { SectionHeading } from '@/components/section-heading'
import { getPublishedPosts } from '@/lib/cms'

export const metadata: Metadata = {
  title: 'Blog: Dicas de Manutenção e Compra de Seminovos',
  description:
    'Dicas de manutenção, revisão, troca de óleo e compra de seminovos, com base nas recomendações das montadoras. Por THG Veículos, Jaraguá do Sul - SC.',
  alternates: { canonical: '/blog' },
  openGraph: { url: '/blog', title: 'Blog | THG Veículos' },
}

export default async function BlogPage() {
  const posts = await getPublishedPosts()

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 md:py-16">
      <SectionHeading eyebrow="Blog" title="Dicas para cuidar bem do seu carro" />

      {posts.length === 0 ? (
        <p className="text-muted-foreground">Nenhum artigo publicado ainda.</p>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/blog/${post.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-lg border bg-card transition-shadow hover:shadow-md"
              >
                {post.data.image && (
                  <img
                    src={post.data.image}
                    alt=""
                    className="aspect-video w-full object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col gap-3 p-6">
                  {post.data.date && (
                    <time dateTime={post.data.date} className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                      {formatDatePtBr(post.data.date)}
                    </time>
                  )}
                  <h2 className="text-xl font-bold leading-snug text-balance group-hover:text-primary">
                    {post.title}
                  </h2>
                  {post.data.description && (
                    <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
                      {post.data.description}
                    </p>
                  )}
                  <span className="mt-auto pt-2 text-sm font-semibold text-primary">Ler artigo</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
