<script setup lang="ts">
interface Props {
  variant?: 'error' | 'success' | 'info' | 'warning'
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'error',
  title: undefined,
})

const variantClasses: Record<NonNullable<Props['variant']>, string> = {
  error: 'border-red-200 bg-red-50 text-red-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  info: 'border-stone-200 bg-stone-50 text-stone-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
}

const ariaRole = computed(() => (props.variant === 'error' ? 'alert' : 'status'))
</script>

<template>
  <div
    :role="ariaRole"
    :class="['rounded-lg border px-4 py-3 text-sm leading-relaxed', variantClasses[variant]]"
  >
    <p v-if="title" class="font-semibold mb-0.5">
      {{ title }}
    </p>
    <slot />
  </div>
</template>
