import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'configure-coop-coep',
      configureServer(server) {
        server.middlewares.use((_req, res, next) => {
          res.setHeader('Cross-Origin-Opener-Policy', 'same-origin')
          res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp')
          res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')
          next()
        })
      },
    },
  ],
  optimizeDeps: {
    exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util'],
  },
  // 本地开发时将 /api 代理到线上 Cloudflare Pages，方便直接联调 UI 与完整流程
  server: {
    proxy: {
      '/api': {
        target: 'https://fanyi.tianao1128.xyz',
        changeOrigin: true,
      },
    },
  },
  // FFmpeg.wasm Worker 需要 classic Worker（非 module），
  // 否则 importScripts 不可用
  worker: {
    format: 'iife',
  },
})
