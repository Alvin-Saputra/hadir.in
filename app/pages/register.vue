<script setup lang="ts">
import { RegisterSchema } from '#shared/schemas/auth'

useHead({
  title: 'Daftar Akun — Hadir.in',
})

const { loggedIn, fetch: fetchSession } = useUserSession()

if (loggedIn.value) {
  await navigateTo('/dashboard', { replace: true })
}

const name = ref('')
const email = ref('')
const password = ref('')
const isSubmitting = ref(false)
const formError = ref('')
const fieldErrors = reactive<{ name?: string; email?: string; password?: string }>({})

const nameInput = ref<{ focus: () => void } | null>(null)
const emailInput = ref<{ focus: () => void } | null>(null)
const passwordInput = ref<{ focus: () => void } | null>(null)

function clearErrors() {
  formError.value = ''
  fieldErrors.name = undefined
  fieldErrors.email = undefined
  fieldErrors.password = undefined
}

async function handleSubmit() {
  clearErrors()

  const parsed = RegisterSchema.safeParse({
    name: name.value,
    email: email.value,
    password: password.value,
  })

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = issue.path[0]
      if (field === 'name' && !fieldErrors.name) fieldErrors.name = issue.message
      if (field === 'email' && !fieldErrors.email) fieldErrors.email = issue.message
      if (field === 'password' && !fieldErrors.password) fieldErrors.password = issue.message
    }

    if (fieldErrors.name) {
      nameInput.value?.focus()
    } else if (fieldErrors.email) {
      emailInput.value?.focus()
    } else if (fieldErrors.password) {
      passwordInput.value?.focus()
    }
    return
  }

  isSubmitting.value = true

  try {
    await $fetch('/api/v1/auth/register', {
      method: 'POST',
      body: parsed.data,
    })

    await fetchSession()
    await navigateTo('/dashboard')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { message?: string }; statusMessage?: string }
    formError.value = fetchErr.data?.message || 'Gagal mendaftar. Silakan coba lagi.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="flex min-h-screen items-center justify-center px-4 py-12">
    <div class="w-full max-w-md space-y-6">
      <div class="text-center space-y-2">
        <NuxtLink
          to="/"
          class="inline-block text-2xl font-bold tracking-tight text-[#2D4F3E] hover:opacity-90"
        >
          Hadir.in
        </NuxtLink>
        <h1 class="text-2xl font-semibold tracking-tight text-stone-900">Buat Akun Gratis</h1>
        <p class="text-sm text-stone-600">
          Mulai buat undangan digital minimalis untuk acara Anda dalam hitungan menit.
        </p>
      </div>

      <section
        class="rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-6"
      >
        <UiAlert v-if="formError" variant="error">
          {{ formError }}
        </UiAlert>

        <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
          <UiInput
            id="name"
            ref="nameInput"
            v-model="name"
            name="name"
            label="Nama Lengkap"
            type="text"
            placeholder="Contoh: Alvin Pratama"
            autocomplete="name"
            enterkeyhint="next"
            :maxlength="100"
            :error="fieldErrors.name"
            required
          />

          <UiInput
            id="email"
            ref="emailInput"
            v-model="email"
            name="email"
            label="Email"
            type="email"
            placeholder="nama@email.com"
            autocomplete="username"
            enterkeyhint="next"
            :spellcheck="false"
            :error="fieldErrors.email"
            required
          />

          <UiInput
            id="new-password"
            ref="passwordInput"
            v-model="password"
            name="password"
            label="Password"
            type="password"
            placeholder="Minimal 8 karakter"
            autocomplete="new-password"
            enterkeyhint="done"
            :minlength="8"
            :maxlength="72"
            hint="Gunakan minimal 8 karakter."
            :error="fieldErrors.password"
            required
          />

          <UiButton type="submit" variant="primary" size="md" :loading="isSubmitting" block>
            {{ isSubmitting ? 'Membuat Akun...' : 'Buat Akun' }}
          </UiButton>
        </form>

        <div class="relative flex items-center">
          <div class="flex-grow border-t border-stone-200" />
          <span class="mx-3 shrink text-xs uppercase tracking-wider text-stone-400">atau</span>
          <div class="flex-grow border-t border-stone-200" />
        </div>

        <a
          href="/api/v1/auth/google"
          class="inline-flex w-full items-center justify-center gap-2.5 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2D4F3E] focus-visible:ring-offset-2"
        >
          <svg class="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Daftar dengan Google
        </a>
      </section>

      <p class="text-center text-sm text-stone-600">
        Sudah punya akun?
        <NuxtLink
          to="/login"
          class="font-medium text-[#2D4F3E] hover:underline focus-visible:outline-none focus-visible:underline"
        >
          Masuk di sini
        </NuxtLink>
      </p>
    </div>
  </main>
</template>
