import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'
import fs from 'fs'

const outDir = path.resolve(__dirname, '../backend/static')

// Pastikan folder build ada sebelum Workbox dijalankan
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true })
}

export default defineConfig({
  root: '.',                
  publicDir: 'public',      
  base: '/',                

  build: {
    outDir: '../backend/static', 
    emptyOutDir: true,
  },

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src') 
    }
  },

  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.svg',
        'favicon.png',
        'fonts/',
        'icons/'
      ],
      manifest: {
        name: 'Tes Kecermatan Angka Hilang',
        short_name: 'Tes Kecermatan',
        description: 'Aplikasi Tes Kecermatan Angka Hilang untuk TNI, Polri, dan PNS',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#1f2937',
        icons: [
          {
            src: 'icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        // Pastikan hanya cache file hasil build
        globDirectory: outDir,
        globPatterns: ['**/*.{js,css,html,png,svg,json}'], // hapus 'icon' & 'webmanifest' jika belum ada
        globIgnores: [
          '**/node_modules/**/*',
          '**/*.docx',
          '**/~$*.docx',
          '**/C:$Recycle.Bin/**/*',
          '**/$Recycle.Bin/**/*',
          'sw.js',
          'workbox-*.js'
        ]
      }
    })
  ],
})
