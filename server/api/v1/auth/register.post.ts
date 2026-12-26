import { useDb } from '~~/server/database'
import { users } from '~~/server/database/schema'
import { eq } from 'drizzle-orm'
import { RegisterSchema } from '#shared/schemas/auth'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = RegisterSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Bad Request',
      message: parsed.error.issues[0]?.message,
    })
  }

  const db = useDb()

  const [user] = await db.select().from(users).where(eq(users.email, parsed.data.email)).limit(1)

  if (user) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Conflict',
      message: 'Email Sudah Terdaftar',
    })
  }

  const passwordHash = await hashPassword(parsed.data.password)

  const [newUser] = await db
    .insert(users)
    .values({
      name: parsed.data.name,
      email: parsed.data.email,
      password_hash: passwordHash,
    })
    .returning({ id: users.id, name: users.name, email: users.email, role: users.role })

  if (!newUser) {
    throw createError({ statusCode: 500, message: 'Gagal membuat akun' })
  }

  await replaceUserSession(event, { user: newUser })

  setResponseStatus(event, 201)

  return { user: newUser }
})
