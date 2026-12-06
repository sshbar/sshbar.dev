import { defineConfig } from 'vite'
import { resolve } from 'node:path'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        codeSigning: resolve(import.meta.dirname, 'code-signing-policy.html'),
        notFound: resolve(import.meta.dirname, '404.html'),
      },
    },
  },
})
