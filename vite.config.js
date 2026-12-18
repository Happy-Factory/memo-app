import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.js',
    // `npm test -- --coverage` のときだけ使われる。下回るとテストが失敗する
    coverage: {
      include: ['src/**/*.{js,jsx}'],
      reporter: ['text'],
      thresholds: { lines: 80 },
    },
  },
})
