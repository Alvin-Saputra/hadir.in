// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'
import eslintConfigPrettier from 'eslint-config-prettier'

export default withNuxt(
  // Custom project rules can be added here
  {
    rules: {
      'vue/multi-word-component-names': 'off',
    },
  },
  // Must be last to disable ESLint rules that conflict with Prettier
  eslintConfigPrettier,
)
