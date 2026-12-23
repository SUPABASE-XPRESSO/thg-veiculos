import Link from 'next/link'
import { redirect } from 'next/navigation'
import { formatDatePtBr } from '@/lib/format-date'
import { getAdminSession } from '@/lib/admin'
import { getAllBlogEntries } from '@/lib/cms'

export default async function BlogManagementPage() {
  if (!(await getAdminSession())) redirect('/admin')
  const entries = await getAllBlogEntries()
  const sortedEntries = [...entries].sort((a, b) =>
    String(b.data.date ?? '').localeCompare(String(a.data.date ?? '')),
  )

  return (
    <main className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-[0.3em] text-muted-foreground uppercase">Conteúdo</p>
          <h1 className="text-3xl font-bold text-balance">Gerenciar blog</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Artigos e rascunhos ficam em <code className="font-mono text-foreground">.v0-cms/blog</code>. Use o editor CMS na aba própria do painel Preview para criar e editar conteúdo; as alterações entram no site após a publicação do projeto.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/blog"
            className="rounded-md border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted"
          >
            Ver blog público
          </Link>
          <Link
            href="/admin"
            className="rounded-md border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted"
          >
            Voltar ao painel
          </Link>
        </div>
      </header>

      <section aria-label="Artigos do blog" className="overflow-hidden rounded-lg border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-4 md:px-5">
          <h2 className="font-semibold">Artigos e rascunhos</h2>
          <p className="text-sm text-muted-foreground">{entries.length} itens</p>
        </div>
        {sortedEntries.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Nenhum artigo cadastrado ainda.</p>
        ) : (
          <ul>
            {sortedEntries.map((entry) => {
              const published = entry.data.status === 'published'
              return (
                <li key={entry.slug} className="flex flex-col gap-3 border-b px-4 py-5 last:border-b-0 md:flex-row md:items-center md:justify-between md:px-5">
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <p className="font-semibold text-balance">{entry.title}</p>
                    {entry.data.description && (
                      <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground text-pretty">
                        {entry.data.description}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {entry.data.date ? formatDatePtBr(entry.data.date) : 'Sem data'} · /blog/{entry.slug}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                      {published ? 'Publicado' : 'Rascunho'}
                    </span>
                    {published && (
                      <Link href={`/blog/${entry.slug}`} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                        Abrir artigo
                      </Link>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </main>
  )
}
