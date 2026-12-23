'use server'

import { eq } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { isAdminEmail } from '@/lib/auth'
import { requireAdmin } from '@/lib/admin'
import { db } from '@/lib/db'
import { session, user } from '@/lib/db/schema'

export type StaffActionResult = { ok: boolean; message: string }

const userIdSchema = z.string().trim().min(1).max(128)
const roleSchema = z.enum(['user', 'employee', 'admin'])

async function getEditableUser(userId: string, actorId: string) {
  const parsedId = userIdSchema.safeParse(userId)
  if (!parsedId.success || parsedId.data === actorId) return null

  const [target] = await db
    .select({ id: user.id, email: user.email, role: user.role })
    .from(user)
    .where(eq(user.id, parsedId.data))
    .limit(1)

  if (!target || isAdminEmail(target.email)) return null
  return target
}

export async function changeStaffRole(
  userId: string,
  _previous: StaffActionResult | null,
  formData: FormData,
): Promise<StaffActionResult> {
  const actor = await requireAdmin()
  const parsedRole = roleSchema.safeParse(formData.get('role'))
  if (!parsedRole.success) return { ok: false, message: 'Selecione um nível de acesso válido.' }

  const target = await getEditableUser(userId, actor.user.id)
  if (!target) return { ok: false, message: 'Esta conta não pode ser alterada.' }

  try {
    await db
      .update(user)
      .set({ role: parsedRole.data, updatedAt: new Date() })
      .where(eq(user.id, target.id))
  } catch (error) {
    console.error('[admin] Falha ao alterar nível de acesso:', error)
    return { ok: false, message: 'Não foi possível salvar o nível de acesso.' }
  }

  revalidatePath('/admin')
  revalidatePath('/admin/funcionarios')
  return { ok: true, message: 'Nível de acesso atualizado.' }
}

export async function toggleStaffSuspension(
  userId: string,
  isCurrentlyBanned: boolean,
  _previous: StaffActionResult | null,
  _formData: FormData,
): Promise<StaffActionResult> {
  const actor = await requireAdmin()
  const target = await getEditableUser(userId, actor.user.id)
  if (!target) return { ok: false, message: 'Esta conta não pode ser alterada.' }

  try {
    await db
      .update(user)
      .set(
        isCurrentlyBanned
          ? { banned: false, banReason: null, banExpires: null, updatedAt: new Date() }
          : {
              banned: true,
              banReason: 'Acesso suspenso por um administrador.',
              banExpires: null,
              updatedAt: new Date(),
            },
      )
      .where(eq(user.id, target.id))

    if (!isCurrentlyBanned) {
      await db.delete(session).where(eq(session.userId, target.id))
    }
  } catch (error) {
    console.error('[admin] Falha ao alterar acesso da conta:', error)
    return { ok: false, message: 'Não foi possível atualizar o acesso.' }
  }

  revalidatePath('/admin')
  revalidatePath('/admin/funcionarios')
  return {
    ok: true,
    message: isCurrentlyBanned ? 'Acesso reativado.' : 'Acesso suspenso e sessões encerradas.',
  }
}
