import Link from 'next/link'
import { desc } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { StaffRow } from '@/components/admin/staff-row'
import { getAdminSession } from '@/lib/admin'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'
import { isAdminEmail } from '@/lib/auth'

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium' })

export default async function StaffManagementPage() {
  const adminSession = await getAdminSession()
  if (!adminSession) redirect('/admin')

  const accounts = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      banned: user.banned,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
    })
    .from(user)
    .orderBy(desc(user.createdAt))
    .limit(200)

  return (
    <main className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-[0.3em] text-muted-foreground uppercase">Acesso da equipe</p>
          <h1 className="text-3xl font-bold text-balance">Gerenciar funcionários</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Contas novas começam sem permissões. Confirme a identidade do funcionário por um canal conhecido antes de liberar o acesso.
          </p>
        </div>
        <Link
          href="/admin"
          className="rounded-md border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted"
        >
          Voltar ao painel
        </Link>
      </header>

      <section aria-label="Contas cadastradas" className="overflow-hidden rounded-lg border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-4 md:px-5">
          <h2 className="font-semibold">Contas cadastradas</h2>
          <p className="text-sm text-muted-foreground">{accounts.length} contas exibidas · limite de 200</p>
        </div>
        {accounts.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">Nenhuma conta cadastrada.</p>
        ) : (
          <ul>
            {accounts.map((account) => (
              <StaffRow
                key={account.id}
                account={{
                  ...account,
                  role: isAdminEmail(account.email) ? 'admin' : account.role,
                  createdLabel: dateFormatter.format(account.createdAt),
                }}
                protectedAccount={
                  account.id === adminSession.user.id || isAdminEmail(account.email)
                }
              />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
