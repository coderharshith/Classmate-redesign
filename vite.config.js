import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  server: { fs: { deny: ['.env', '.env.*', '**/.git/**', '**/.work/**'] } },
  build: { chunkSizeWarningLimit: 1000 },
})
