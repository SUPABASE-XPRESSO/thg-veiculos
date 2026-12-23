'use client'

import { useState } from 'react'
import { authClient } from '@/lib/auth-client'

const inputClass =
  'w-full rounded-md border bg-card px-3 py-2.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30'

export function ChangePasswordForm() {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSuccess(false)
    setPending(true)

    const formElement = event.currentTarget
    const formData = new FormData(formElement)
    const currentPassword = String(formData.get('currentPassword') ?? '')
    const newPassword = String(formData.get('newPassword') ?? '')
    const confirmPassword = String(formData.get('confirmPassword') ?? '')

    if (newPassword.length < 12) {
      setError('A nova senha deve ter pelo menos 12 caracteres.')
      setPending(false)
      return
    }

    if (newPassword !== confirmPassword) {
      setError('A confirmação não corresponde à nova senha.')
      setPending(false)
      return
    }

    try {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      })

      if (result.error) {
        setError('Não foi possível alterar a senha. Confira a senha atual e tente novamente.')
        return
      }

      formElement.reset()
      setSuccess(true)
    } catch {
      setError('Não foi possível alterar a senha. Tente novamente.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-lg border bg-card p-5 md:p-6" aria-labelledby="change-password-title">
      <div className="flex flex-col gap-1">
        <h2 id="change-password-title" className="text-lg font-semibold">Segurança da conta</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Atualize a senha da conta principal. A senha atual é necessária e as outras sessões serão encerradas.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="currentPassword" className="text-sm font-medium">Senha atual</label>
          <input id="currentPassword" name="currentPassword" type="password" required autoComplete="current-password" className={inputClass} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="newPassword" className="text-sm font-medium">Nova senha</label>
          <input id="newPassword" name="newPassword" type="password" required minLength={12} autoComplete="new-password" aria-describedby="new-password-hint" className={inputClass} />
          <p id="new-password-hint" className="text-xs text-muted-foreground">Use pelo menos 12 caracteres.</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirmPassword" className="text-sm font-medium">Confirme a nova senha</label>
          <input id="confirmPassword" name="confirmPassword" type="password" required minLength={12} autoComplete="new-password" className={inputClass} />
        </div>
        {error && <p role="alert" className="text-sm text-destructive md:col-span-3">{error}</p>}
        {success && <p role="status" className="text-sm text-muted-foreground md:col-span-3">Senha alterada. As outras sessões foram encerradas.</p>}
        <div className="md:col-span-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {pending ? 'Atualizando...' : 'Alterar senha'}
          </button>
        </div>
      </form>
    </section>
  )
}
