'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

const inputClass =
  'w-full rounded-md border bg-card px-3 py-2.5 text-sm outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/30'

export function LoginForm() {
  const router = useRouter()
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim().toLowerCase()
    const password = String(form.get('password'))

    const result =
      mode === 'sign-in'
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({ email, password, name: 'THG Veículos' })

    setPending(false)
    if (result.error) {
      setError(
        mode === 'sign-in'
          ? 'E-mail ou senha incorretos.'
          : 'Não foi possível criar o acesso. Use o e-mail autorizado e uma senha com 8+ caracteres.',
      )
      return
    }
    router.refresh()
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 rounded-lg border bg-card p-6 md:p-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">{mode === 'sign-in' ? 'Entrar no painel' : 'Criar acesso'}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {mode === 'sign-in'
            ? 'Acesso restrito à equipe THG Veículos.'
            : 'Primeiro acesso: use o e-mail autorizado da loja e escolha uma senha.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium">
            E-mail
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium">
            Senha
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
            aria-describedby={mode === 'sign-up' ? 'password-hint' : undefined}
            className={inputClass}
          />
          {mode === 'sign-up' && (
            <p id="password-hint" className="text-xs text-muted-foreground">
              Crie uma senha com no mínimo 8 caracteres.
            </p>
          )}
        </div>
        {error && (
          <p role="alert" className="text-sm text-primary">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-primary px-4 py-2.5 font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? 'Aguarde...' : mode === 'sign-in' ? 'Entrar' : 'Criar acesso'}
        </button>
      </form>

      <button
        type="button"
        onClick={() => {
          setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')
          setError(null)
        }}
        className="text-sm font-medium underline-offset-4 hover:underline"
      >
        {mode === 'sign-in' ? 'Primeiro acesso? Criar senha' : 'Já tenho senha'}
      </button>
    </div>
  )
}
