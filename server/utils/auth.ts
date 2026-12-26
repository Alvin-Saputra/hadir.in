import type { H3Event } from 'h3'
export async function requireAuth(event: H3Event) {
  const cookie = await getUserSession(event)

  if (!cookie.user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
      message: 'Silakan login terlebih dahulu',
    })
  }

  return cookie.user
}

export async function requireAdmin(event: H3Event) {
  const user = await requireAuth(event)

  if (user.role !== 'admin') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Forbidden',
      message: 'Akses ditolak. Khusus Admin',
    })
  }

  return user
}
