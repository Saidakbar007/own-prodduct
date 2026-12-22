import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

export default defineConfig(({ mode }) => ({
  // Относительные пути: сайт живёт в подпапке GitHub Pages, а Android-сборка в корне.
  base: './',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    react(),
    VitePWA({
      // В Android-приложении файлы уже лежат внутри, кэш мешал бы обновлениям.
      disable: mode === 'android',
      registerType: 'prompt',
      includeAssets: ['icons/apple-touch-icon.png', 'icons/favicon.svg'],
      manifest: {
        name: 'NewLife',
        short_name: 'NewLife',
        description: 'Тренировки под твой опыт и другие сферы жизни',
        lang: 'ru',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        background_color: '#090C11',
        theme_color: '#090C11',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,webp,png,svg,woff2}'], navigateFallback: 'index.html' },
    }),
  ],
  test: { include: ['tests/unit/**/*.test.ts'] },
}));
