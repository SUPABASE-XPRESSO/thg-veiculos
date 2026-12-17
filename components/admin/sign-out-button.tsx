'use client'

import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

export function SignOutButton() {
  const router = useRouter()
  return (
    <button
      type="button"
      onClick={async () => {
        await authClient.signOut()
        router.refresh()
      }}
      className="rounded-md border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted"
    >
      Sair
    </button>
  )
}
