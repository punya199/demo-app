import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { analyzer } from 'vite-bundle-analyzer'
import eslint from 'vite-plugin-eslint2'
import { defineConfig } from 'vitest/config'

const dropConsoleMinify = { compress: { dropConsole: true }, mangle: true, codegen: true }

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      jsxImportSource: '@emotion/react', // Instructs Vite to use Emotion's jsx function
    }),
    tailwindcss(),
    !process.env.VITEST &&
      eslint({
        lintOnStart: true,
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['node_modules/**'],
        cache: false,
      }),
    process.env.ANALYZE === 'true' && analyzer(),
  ],
  // Strip console.* calls from production bundles (dev server is unaffected).
  build: { rolldownOptions: { output: { minify: dropConsoleMinify } } },
  worker: { rolldownOptions: { output: { minify: dropConsoleMinify } } },
  assetsInclude: ['**/*.png', '**/*.jpg', '**/*.jpeg', '**/*.gif', '**/*.svg', '**/*.webp'],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
})
