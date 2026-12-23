import 'server-only'
import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { auth, isAdminEmail } from '@/lib/auth'
import { db } from '@/lib/db'
import { user } from '@/lib/db/schema'

type Session = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>

export type StaffAccessState =
  | { status: 'signed-out'; session: null; role: null }
  | {
      status: 'pending' | 'suspended' | 'employee' | 'admin'
      session: Session
      role: string
    }

export async function getStaffAccessState(): Promise<StaffAccessState> {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return { status: 'signed-out', session: null, role: null }

  const [account] = await db
    .select({ role: user.role, banned: user.banned })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1)

  if (!account) return { status: 'pending', session, role: 'user' }
  if (account.banned) return { status: 'suspended', session, role: account.role }
  if (isAdminEmail(session.user.email)) return { status: 'admin', session, role: 'admin' }

  const role = account.role
  if (role === 'admin') return { status: 'admin', session, role }
  if (role === 'employee') return { status: 'employee', session, role }
  return { status: 'pending', session, role }
}

export async function getAdminSession() {
  const access = await getStaffAccessState()
  return access.status === 'admin' ? access.session : null
}

export async function getEmployeeSession() {
  const access = await getStaffAccessState()
  return access.status === 'admin' || access.status === 'employee' ? access.session : null
}

export async function requireAdmin() {
  const session = await getAdminSession()
  if (!session) throw new Error('Unauthorized')
  return session
}

export async function requireEmployee() {
  const session = await getEmployeeSession()
  if (!session) throw new Error('Unauthorized')
  return session
}
