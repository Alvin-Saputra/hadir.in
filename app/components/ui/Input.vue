<script setup lang="ts">
interface Props {
  id: string
  name: string
  label: string
  type?: 'text' | 'email' | 'password' | 'url' | 'date' | 'time' | 'number'
  placeholder?: string
  autocomplete?: string
  enterkeyhint?: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send'
  spellcheck?: boolean
  required?: boolean
  disabled?: boolean
  minlength?: number
  maxlength?: number
  error?: string
  hint?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  placeholder: undefined,
  autocomplete: undefined,
  enterkeyhint: undefined,
  spellcheck: undefined,
  required: false,
  disabled: false,
  minlength: undefined,
  maxlength: undefined,
  error: undefined,
  hint: undefined,
})

const model = defineModel<string>({ default: '' })

const showPassword = ref(false)
const inputEl = ref<HTMLInputElement | null>(null)

const isPasswordType = computed(() => props.type === 'password')
const resolvedType = computed(() =>
  isPasswordType.value && showPassword.value ? 'text' : props.type,
)

const errorId = computed(() => `${props.id}-error`)
const hintId = computed(() => `${props.id}-hint`)

const describedBy = computed(() => {
  if (props.error) return errorId.value
  if (props.hint) return hintId.value
  return undefined
})

function focus() {
  inputEl.value?.focus()
}

defineExpose({ focus })
</script>

<template>
  <div class="space-y-1.5">
    <label :for="id" class="block text-sm font-medium text-stone-700">
      {{ label }}
    </label>

    <div class="relative">
      <input
        :id="id"
        ref="inputEl"
        v-model="model"
        :name="name"
        :type="resolvedType"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :enterkeyhint="enterkeyhint"
        :spellcheck="spellcheck"
        :required="required"
        :disabled="disabled"
        :minlength="minlength"
        :maxlength="maxlength"
        :aria-invalid="error ? 'true' : 'false'"
        :aria-describedby="describedBy"
        :class="[
          'block w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:bg-stone-100',
          isPasswordType ? 'pr-16' : '',
          error
            ? 'border-red-500 focus:border-red-500 focus:ring-red-200'
            : 'border-stone-300 focus:border-[#2D4F3E] focus:ring-[#2D4F3E]/20',
        ]"
      />

      <button
        v-if="isPasswordType"
        type="button"
        class="absolute inset-y-0 right-0 flex items-center px-3 text-xs font-medium text-stone-500 hover:text-stone-800 focus-visible:outline-none focus-visible:text-[#2D4F3E] cursor-pointer"
        :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
        :aria-pressed="showPassword ? 'true' : 'false'"
        @click="showPassword = !showPassword"
      >
        {{ showPassword ? 'Sembunyi' : 'Lihat' }}
      </button>
    </div>

    <p v-if="error" :id="errorId" class="text-xs text-red-600">
      {{ error }}
    </p>
    <p v-else-if="hint" :id="hintId" class="text-xs text-stone-500">
      {{ hint }}
    </p>
  </div>
</template>
