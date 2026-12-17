import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Painel administrativo',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 md:py-14">{children}</div>
}
