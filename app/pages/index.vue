<script setup lang="ts">
useHead({
  title: 'Hadir.in — Undangan Digital Multi-Event Minimalis',
})

const { loggedIn, user, clear } = useUserSession()
const isLoggingOut = ref(false)

async function handleLogout() {
  isLoggingOut.value = true
  try {
    await $fetch('/api/v1/auth/logout', { method: 'POST' })
    await clear()
  } finally {
    isLoggingOut.value = false
  }
}
</script>

<template>
  <main class="flex min-h-screen flex-col items-center justify-center px-4 text-center">
    <div class="max-w-lg space-y-6">
      <p class="text-xs font-semibold uppercase tracking-[0.2em] text-[#2D4F3E]">Hadir.in</p>
      <h1 class="text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
        Undangan Digital Minimalis untuk Setiap Acara
      </h1>
      <p class="text-stone-600">
        Buat, sesuaikan dengan live preview, dan bagikan tautan undangan acara Anda dalam hitungan
        menit.
      </p>

      <div v-if="loggedIn && user" class="space-y-4 pt-2">
        <UiAlert variant="success">
          Masuk sebagai <strong>{{ user.name }}</strong> ({{ user.email }}) — role:
          <span class="font-mono text-xs">{{ user.role }}</span>
        </UiAlert>

        <div class="flex flex-wrap items-center justify-center gap-3">
          <NuxtLink
            to="/dashboard"
            class="inline-flex items-center justify-center rounded-lg bg-[#2D4F3E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#233f31] transition-colors"
          >
            Buka Dashboard
          </NuxtLink>
          <UiButton variant="outline" :loading="isLoggingOut" @click="handleLogout">
            Keluar
          </UiButton>
        </div>
      </div>

      <div v-else class="flex flex-wrap items-center justify-center gap-3 pt-2">
        <NuxtLink
          to="/register"
          class="inline-flex items-center justify-center rounded-lg bg-[#2D4F3E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#233f31] transition-colors"
        >
          Daftar Gratis
        </NuxtLink>
        <NuxtLink
          to="/login"
          class="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50 transition-colors"
        >
          Masuk
        </NuxtLink>
      </div>
    </div>
  </main>
</template>

