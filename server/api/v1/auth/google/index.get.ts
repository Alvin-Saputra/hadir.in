import { eq } from 'drizzle-orm'
import { useDb } from '~~/server/database'
import { users } from '~~/server/database/schema'

interface GoogleUserProfile {
  sub?: string
  email?: string
  email_verified?: boolean
  name?: string
  picture?: string
}

export default defineOAuthGoogleEventHandler({
  config: {
    scope: ['openid', 'email', 'profile'],
  },

  async onSuccess(event, { user: rawGoogleUser }) {
    const googleUser = rawGoogleUser as GoogleUserProfile

    // 1. Pastikan Google mengembalikan email yang sudah terverifikasi
    if (!googleUser.email || googleUser.email_verified === false) {
      return sendRedirect(event, '/login?error=email_unverified')
    }

    const email = googleUser.email.trim().toLowerCase()
    const fallbackName = email.split('@')[0] || 'Pengguna'
    const name = (googleUser.name?.trim() || fallbackName).slice(0, 100)

    const db = useDb()

    // 2. Cek apakah email sudah ada di tabel `users` (cocokkan akun lama)
    const [existingUser] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1)

    let sessionUser = existingUser

    // 3. Jika belum terdaftar, buat akun baru di tabel `users` tanpa password
    if (!sessionUser) {
      const [createdUser] = await db
        .insert(users)
        .values({
          name,
          email,
          password_hash: null,
        })
        .returning({
          id: users.id,
          name: users.name,
          email: users.email,
          role: users.role,
        })

      if (!createdUser) {
        return sendRedirect(event, '/login?error=account_creation_failed')
      }

      sessionUser = createdUser
    }

    // 4. Simpan sesi ke HttpOnly cookie terenkripsi lalu arahkan ke Dashboard
    await replaceUserSession(event, { user: sessionUser })

    return sendRedirect(event, '/dashboard')
  },

  onError(event, error) {
    console.error('[Google OAuth Error]', error)
    return sendRedirect(event, '/login?error=oauth_failed')
  },
})
