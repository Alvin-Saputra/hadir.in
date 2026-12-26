import { useDb } from '~~/server/database'
import { users } from '~~/server/database/schema'
import { eq } from 'drizzle-orm'
import { LoginSchema } from '~~/shared/schemas/auth'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = LoginSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: parsed.error.issues[0]?.message,
    })
  }

  const db = useDb()

  const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1)

  if (!user || !user.password_hash) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
      message: 'Email atau password salah',
    })
  }

  const isValid = await verifyPassword(user.password_hash, parsed.data.password)

  if (!isValid) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Unauthorized',
      message: 'Email atau password salah',
    })
  }

  const safeUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }

  await replaceUserSession(event, { user: safeUser })

  setResponseStatus(event, 200)

  return { user: safeUser }
})
