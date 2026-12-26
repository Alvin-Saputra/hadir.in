import { sql } from 'drizzle-orm'
import { useDb } from '~~/server/database'

export default defineEventHandler(async () => {
  const db = useDb()
  const result = await db.execute(sql`SELECT version()`)

  return {
    status: 'ok',
    database: result.rows[0]?.version,
  }
})
