import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const okxProxy = {
  '/api/okx': {
    target: 'https://www.gwoyexafcx.blue',
    changeOrigin: true,
    rewrite: (path: string) => path.replace(/^\/api\/okx/, '/api/v5'),
  },
}

export default defineConfig({
  plugins: [react()],
  server: { proxy: okxProxy },
  preview: { proxy: okxProxy },
})
