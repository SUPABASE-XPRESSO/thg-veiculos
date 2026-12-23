import Link from 'next/link'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'
import { getAdminSession } from '@/lib/admin'
import { getAllVehiclesForAdmin } from '@/lib/vehicles'
import { LoginForm } from '@/components/admin/login-form'
import { SignOutButton } from '@/components/admin/sign-out-button'
import { ChangePasswordForm } from '@/components/admin/change-password-form'
import { VehicleRow } from '@/components/admin/vehicle-row'

type Props = { searchParams: Promise<{ salvo?: string; removido?: string }> }

export default async function AdminPage({ searchParams }: Props) {
  const session = await getAdminSession()

  if (!session) {
    const anySession = await auth.api.getSession({ headers: await headers() })
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        {anySession && (
          <p className="text-sm text-muted-foreground">Esta conta não tem permissão de administrador.</p>
        )}
        {anySession ? <SignOutButton /> : <LoginForm />}
      </div>
    )
  }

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
        <div className="flex gap-2">
          <Link
            href="/admin/veiculos/novo"
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Adicionar veículo
          </Link>
          <SignOutButton />
        </div>
      </div>

      <ChangePasswordForm />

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
