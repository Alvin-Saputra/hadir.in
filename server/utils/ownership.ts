import { z } from 'zod'
import { and, eq } from 'drizzle-orm'
import { useDb } from '../database'
import { invitations } from '../database/schema'

export async function verifyInvitationOwnership(invitationId: string, userId: string) {
  const isInvitationIdValid = z.uuid().safeParse(invitationId)

  if (!isInvitationIdValid.success) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Tautan undangan tidak ditemukan',
    })
  }

  const [invitation] = await useDb()
    .select()
    .from(invitations)
    .where(and(eq(invitations.id, invitationId), eq(invitations.user_id, userId)))
    .limit(1)

  if (!invitation) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Not Found',
      message: 'Tautan undangan tidak ditemukan',
    })
  }

  return invitation
}
