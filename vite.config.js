import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { snackPhotos } from './build/snack-photos-plugin.js'

export default defineConfig({
  plugins: [vue(), snackPhotos()],
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'node',
  },
})
