import Link from 'next/link'
import { getStaffAccessState } from '@/lib/admin'
import { getAllVehiclesForAdmin } from '@/lib/vehicles'
import { LoginForm } from '@/components/admin/login-form'
import { SignOutButton } from '@/components/admin/sign-out-button'
import { VehicleRow } from '@/components/admin/vehicle-row'

type Props = { searchParams: Promise<{ salvo?: string; removido?: string }> }

export default async function AdminPage({ searchParams }: Props) {
  const access = await getStaffAccessState()

  if (access.status === 'signed-out') {
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        <LoginForm />
      </div>
    )
  }

  if (access.status === 'pending' || access.status === 'suspended') {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-5 rounded-lg border bg-card p-6 md:p-8">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-[0.3em] text-muted-foreground uppercase">Acesso à equipe</p>
          <h1 className="text-2xl font-bold">
            {access.status === 'suspended' ? 'Acesso suspenso' : 'Aguardando liberação'}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {access.status === 'suspended'
              ? 'Esta conta está suspensa. Fale com um administrador da THG Veículos.'
              : 'A conta foi criada sem permissões. Um administrador precisa aprovar seu acesso ao estoque.'}
          </p>
        </div>
        <p className="text-sm text-muted-foreground">Conectado como {access.session.user.email}</p>
        <SignOutButton />
      </div>
    )
  }

  const { session } = access
  const isAdmin = access.status === 'admin'
  const [vehicles, params] = await Promise.all([getAllVehiclesForAdmin(), searchParams])

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-semibold tracking-[0.3em] text-muted-foreground uppercase">Painel</p>
          <h1 className="text-3xl font-bold">Estoque</h1>
          <p className="text-sm text-muted-foreground">
            {vehicles.length} veículos · conectado como {session.user.email}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAdmin && (
            <>
              <Link
                href="/admin/funcionarios"
                className="rounded-md border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted"
              >
                Gerenciar funcionários
              </Link>
              <Link
                href="/admin/blog"
                className="rounded-md border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted"
              >
                Gerenciar blog
              </Link>
            </>
          )}
          <Link
            href="/admin/veiculos/novo"
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Adicionar veículo
          </Link>
          <SignOutButton />
        </div>
      </div>

      {(params.salvo || params.removido) && (
        <p role="status" className="rounded-md border bg-card px-4 py-3 text-sm font-medium">
          {params.salvo ? 'Veículo salvo. O site já foi atualizado.' : 'Veículo removido do site.'}
        </p>
      )}

      {vehicles.length === 0 ? (
        <p className="rounded-lg border bg-card p-8 text-center text-muted-foreground">
          Nenhum veículo cadastrado ainda.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {vehicles.map((v) => (
            <VehicleRow key={v.id} vehicle={v} />
          ))}
        </ul>
      )}
    </>
  )
}
