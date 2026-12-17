import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@goldeneggs/ui': resolve(import.meta.dirname),
    },
  },
  test: {
    environment: 'happy-dom',
    include: ['tests/**/*.spec.js'],
    globals: false,
  },
})
