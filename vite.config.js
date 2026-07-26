import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),

    // Konfigurasi Progressive Web App (PWA) via Workbox
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.ico',
        'icons/apple-touch-icon.png',
        'icons/icon-192x192.png',
        'icons/icon-512x512.png',
      ],

      // Manifest web app
      manifest: {
        name: 'VeggieLens – Plant & Vegetable Recognition',
        short_name: 'VeggieLens',
        description: 'Deteksi sayuran & dapatkan fakta menarik secara lokal via AI (TensorFlow.js + Transformers.js)',
        theme_color: '#16a34a',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: 'icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'icons/apple-touch-icon.png',
            sizes: '180x180',
            type: 'image/png',
          },
        ],
      },

      // Strategy & runtime caching untuk offline PWA
      workbox: {
        // Precache aset frontend utama
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],

        // Precache berkas model AI lokal
        additionalManifestEntries: [
          { url: '/model/model.json', revision: null },
          { url: '/model/metadata.json', revision: null },
          { url: '/model/weights.bin', revision: null },
        ],

        // Runtime caching untuk model HuggingFace CDN
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/huggingface\.co\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'hf-model-cache',
              expiration: { maxEntries: 50, maxAgeSeconds: 30 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /^https:\/\/cdn-lfs.*\.huggingface\.co\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'hf-lfs-cache',
              expiration: { maxEntries: 50, maxAgeSeconds: 30 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],

        // Izinkan file besar (weights.bin ~2MB)
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024, // 10 MB
      },
    }),
  ],

  server: {
    port: 3001,
    host: true,
  },

  build: {
    // TF.js + Transformers.js WASM memang besar — suppress warning yang tidak relevan
    chunkSizeWarningLimit: 25000,
  },
});

