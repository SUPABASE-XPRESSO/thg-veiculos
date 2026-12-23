'use client'

import { useActionState } from 'react'
import { changeStaffRole, toggleStaffSuspension } from '@/app/admin/staff-actions'
import type { StaffActionResult } from '@/app/admin/staff-actions'

type Role = 'user' | 'employee' | 'admin'

type Props = {
  account: {
    id: string
    name: string
    email: string
    role: string
    banned: boolean
    emailVerified: boolean
    createdLabel: string
  }
  protectedAccount: boolean
}

const roleLabels: Record<Role, string> = {
  user: 'Sem acesso',
  employee: 'Funcionário',
  admin: 'Administrador',
}

function ActionMessage({ state }: { state: StaffActionResult | null }) {
  if (!state) return null
  return (
    <p role={state.ok ? 'status' : 'alert'} className={`text-xs ${state.ok ? 'text-muted-foreground' : 'text-destructive'}`}>
      {state.message}
    </p>
  )
}

export function StaffRow({ account, protectedAccount }: Props) {
  const [roleState, roleAction, rolePending] = useActionState(
    changeStaffRole.bind(null, account.id),
    null,
  )
  const [accessState, accessAction, accessPending] = useActionState(
    toggleStaffSuspension.bind(null, account.id, account.banned),
    null,
  )
  const role = (['user', 'employee', 'admin'] as const).includes(account.role as Role)
    ? (account.role as Role)
    : 'user'

  return (
    <li className="flex flex-col gap-4 border-b px-4 py-5 last:border-b-0 md:flex-row md:items-center md:justify-between md:px-5">
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-semibold">{account.name || 'Sem nome'}</p>
          {protectedAccount && (
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
              Administrador principal
            </span>
          )}
          {account.banned && (
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
              Suspenso
            </span>
          )}
        </div>
        <p className="break-all text-sm text-muted-foreground">{account.email}</p>
        <p className="text-xs text-muted-foreground">
          Criada em {account.createdLabel} · {account.emailVerified ? 'E-mail verificado' : 'E-mail não verificado'}
        </p>
      </div>

      <div className="flex min-w-0 flex-col gap-3 md:w-[22rem]">
        <form action={roleAction} className="flex flex-wrap items-center gap-2">
          <label htmlFor={`role-${account.id}`} className="sr-only">
            Nível de acesso de {account.name || account.email}
          </label>
          <select
            id={`role-${account.id}`}
            name="role"
            defaultValue={role}
            disabled={protectedAccount || rolePending}
            className="min-w-36 flex-1 rounded-md border bg-background px-3 py-2 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30 disabled:opacity-60"
          >
            {(Object.keys(roleLabels) as Role[]).map((value) => (
              <option key={value} value={value}>
                {roleLabels[value]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={protectedAccount || rolePending}
            className="rounded-md border px-3 py-2 text-sm font-semibold transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
          >
            {rolePending ? 'Salvando…' : 'Salvar nível'}
          </button>
          <ActionMessage state={roleState} />
        </form>

        <form action={accessAction}>
          <button
            type="submit"
            disabled={protectedAccount || accessPending}
            className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:cursor-not-allowed disabled:opacity-60"
          >
            {accessPending
              ? 'Atualizando…'
              : account.banned
                ? 'Reativar acesso'
                : 'Suspender acesso'}
          </button>
          <ActionMessage state={accessState} />
        </form>
      </div>
    </li>
  )
}
