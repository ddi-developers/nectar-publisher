import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { fileURLToPath } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [vue(), viteSingleFile()],
  resolve: {
    alias: {
      // lifecycle40 imports node:fs for file helpers the app never uses in the browser
      'node:fs': fileURLToPath(new URL('./src/helpers/node-fs-browser.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'happy-dom',
  },
})
